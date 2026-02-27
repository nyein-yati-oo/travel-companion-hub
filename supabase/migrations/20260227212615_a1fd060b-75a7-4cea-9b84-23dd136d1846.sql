
-- ========================
-- TRANSACTIONAL BOOKING RPC
-- Handles: booking code generation, seat check/decrement, points, tier recalc
-- ========================
CREATE OR REPLACE FUNCTION public.create_booking(
  p_user_id UUID,
  p_destination_city_id UUID,
  p_booking_type text,
  p_start_date DATE,
  p_end_date DATE,
  p_adults INT,
  p_children INT,
  p_selected_transport text,
  p_selected_flight_id UUID DEFAULT NULL,
  p_selected_bus_id UUID DEFAULT NULL,
  p_selected_package_id UUID DEFAULT NULL,
  p_selected_hotel_id UUID DEFAULT NULL,
  p_offer_code TEXT DEFAULT NULL,
  p_subtotal NUMERIC DEFAULT 0,
  p_discount_amount NUMERIC DEFAULT 0,
  p_offer_discount_amount NUMERIC DEFAULT 0,
  p_offer_points_spent INT DEFAULT 0,
  p_final_total NUMERIC DEFAULT 0
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_booking_code TEXT;
  v_nights INT;
  v_passenger_total INT;
  v_tier tier_type;
  v_points_earned INT;
  v_multiplier INT;
  v_current_points INT;
  v_new_points INT;
  v_new_tier tier_type;
  v_seats INT;
  v_booking_id UUID;
  v_attempts INT := 0;
  v_code_exists BOOLEAN;
BEGIN
  -- Calculate derived values
  v_nights := p_end_date - p_start_date;
  v_passenger_total := p_adults + p_children;

  IF v_nights <= 0 THEN
    RETURN json_build_object('error', 'End date must be after start date');
  END IF;

  -- Get current tier
  SELECT tier, points INTO v_tier, v_current_points
  FROM membership WHERE user_id = p_user_id;

  IF v_tier IS NULL THEN
    v_tier := 'BRONZE';
    v_current_points := 0;
  END IF;

  -- Check offer eligibility
  IF p_offer_code IS NOT NULL AND p_offer_points_spent > 0 THEN
    IF v_current_points < p_offer_points_spent THEN
      RETURN json_build_object('error', 'Not enough points for this offer');
    END IF;
  END IF;

  -- Check seat availability and decrement
  IF p_selected_transport = 'FLIGHT' AND p_selected_flight_id IS NOT NULL THEN
    SELECT seats_available INTO v_seats FROM flights WHERE id = p_selected_flight_id FOR UPDATE;
    IF v_seats IS NULL THEN
      RETURN json_build_object('error', 'Flight not found');
    END IF;
    IF v_seats < v_passenger_total THEN
      RETURN json_build_object('error', 'Not enough seats on selected flight. Available: ' || v_seats);
    END IF;
    UPDATE flights SET seats_available = seats_available - v_passenger_total WHERE id = p_selected_flight_id;
  ELSIF p_selected_transport = 'BUS' AND p_selected_bus_id IS NOT NULL THEN
    SELECT seats_available INTO v_seats FROM buses WHERE id = p_selected_bus_id FOR UPDATE;
    IF v_seats IS NULL THEN
      RETURN json_build_object('error', 'Bus not found');
    END IF;
    IF v_seats < v_passenger_total THEN
      RETURN json_build_object('error', 'Not enough seats on selected bus. Available: ' || v_seats);
    END IF;
    UPDATE buses SET seats_available = seats_available - v_passenger_total WHERE id = p_selected_bus_id;
  END IF;

  -- Generate unique booking code: B + YYYYMMDD + - + 3 random digits
  LOOP
    v_booking_code := 'B' || to_char(now(), 'YYYYMMDD') || '-' || lpad(floor(random() * 1000)::text, 3, '0');
    SELECT EXISTS(SELECT 1 FROM bookings WHERE booking_code = v_booking_code) INTO v_code_exists;
    EXIT WHEN NOT v_code_exists;
    v_attempts := v_attempts + 1;
    IF v_attempts > 20 THEN
      RETURN json_build_object('error', 'Could not generate unique booking code');
    END IF;
  END LOOP;

  -- Calculate points earned
  v_multiplier := CASE v_tier
    WHEN 'BRONZE' THEN 1
    WHEN 'SILVER' THEN 2
    WHEN 'GOLD' THEN 3
    ELSE 1
  END;
  v_points_earned := floor(p_final_total * v_multiplier);

  -- Insert booking
  INSERT INTO bookings (
    booking_code, user_id, destination_city_id, booking_type, start_date, end_date,
    nights, adults, children, passenger_total, selected_transport,
    selected_flight_id, selected_bus_id, selected_package_id, selected_hotel_id,
    tier_at_booking, points_earned, offer_code, offer_points_spent,
    subtotal, discount_amount, offer_discount_amount, final_total, status
  ) VALUES (
    v_booking_code, p_user_id, p_destination_city_id, p_booking_type::booking_type,
    p_start_date, p_end_date, v_nights, p_adults, p_children, v_passenger_total,
    p_selected_transport::transport_type, p_selected_flight_id, p_selected_bus_id,
    p_selected_package_id, p_selected_hotel_id, v_tier, v_points_earned,
    p_offer_code, p_offer_points_spent, p_subtotal, p_discount_amount,
    p_offer_discount_amount, p_final_total, 'PAID'::booking_status
  )
  RETURNING id INTO v_booking_id;

  -- Update membership: deduct offer points + add earned points
  v_new_points := v_current_points - p_offer_points_spent + v_points_earned;
  IF v_new_points < 0 THEN v_new_points := 0; END IF;

  -- Recalculate tier
  v_new_tier := CASE
    WHEN v_new_points >= 10001 THEN 'GOLD'::tier_type
    WHEN v_new_points >= 2501 THEN 'SILVER'::tier_type
    ELSE 'BRONZE'::tier_type
  END;

  UPDATE membership SET
    points = v_new_points,
    tier = v_new_tier,
    updated_at = now()
  WHERE user_id = p_user_id;

  RETURN json_build_object(
    'success', true,
    'booking_id', v_booking_id,
    'booking_code', v_booking_code,
    'points_earned', v_points_earned,
    'new_points_total', v_new_points,
    'new_tier', v_new_tier
  );
END;
$$;
