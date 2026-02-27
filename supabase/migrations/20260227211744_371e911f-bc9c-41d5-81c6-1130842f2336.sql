
-- ========================
-- ENUMS
-- ========================
CREATE TYPE public.app_role AS ENUM ('admin', 'customer');
CREATE TYPE public.package_type AS ENUM ('GROUP', 'INDIVIDUAL', 'FAMILY');
CREATE TYPE public.transport_type AS ENUM ('FLIGHT', 'BUS');
CREATE TYPE public.transport_allowed AS ENUM ('FLIGHT_OR_BUS');
CREATE TYPE public.booking_type AS ENUM ('PACKAGE', 'CUSTOMIZE');
CREATE TYPE public.booking_status AS ENUM ('PAID', 'CONFIRMED', 'CANCELED');
CREATE TYPE public.cancel_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE public.offer_type AS ENUM ('FLAT', 'PERCENT');
CREATE TYPE public.flight_type AS ENUM ('COUNTRY_FLIGHT', 'CITY_FLIGHT');
CREATE TYPE public.tier_type AS ENUM ('BRONZE', 'SILVER', 'GOLD');

-- ========================
-- PROFILES
-- ========================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT 'New User',
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ========================
-- USER ROLES (security-critical separate table)
-- ========================
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'customer',
  UNIQUE(user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- ========================
-- SECURITY DEFINER: has_role
-- ========================
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- ========================
-- MEMBERSHIP (Voyager Club)
-- ========================
CREATE TABLE public.membership (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  points INT NOT NULL DEFAULT 0,
  tier tier_type NOT NULL DEFAULT 'BRONZE',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.membership ENABLE ROW LEVEL SECURITY;

-- ========================
-- COUNTRIES
-- ========================
CREATE TABLE public.countries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  photo_path TEXT
);
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;

-- ========================
-- CITIES
-- ========================
CREATE TABLE public.cities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID NOT NULL REFERENCES public.countries(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  photo_path TEXT,
  UNIQUE(country_id, name)
);
ALTER TABLE public.cities ENABLE ROW LEVEL SECURITY;

-- ========================
-- HOTELS
-- ========================
CREATE TABLE public.hotels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  stars INT NOT NULL CHECK (stars >= 2 AND stars <= 5),
  price_per_night NUMERIC NOT NULL,
  photo_path TEXT NOT NULL,
  description TEXT,
  UNIQUE(city_id, name)
);
ALTER TABLE public.hotels ENABLE ROW LEVEL SECURITY;

-- ========================
-- PLACES
-- ========================
CREATE TABLE public.places (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  photo_path TEXT NOT NULL,
  description TEXT,
  UNIQUE(city_id, name)
);
ALTER TABLE public.places ENABLE ROW LEVEL SECURITY;

-- ========================
-- AIRLINES
-- ========================
CREATE TABLE public.airlines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  logo_path TEXT NOT NULL
);
ALTER TABLE public.airlines ENABLE ROW LEVEL SECURITY;

-- ========================
-- BUSLINES
-- ========================
CREATE TABLE public.buslines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  logo_path TEXT NOT NULL
);
ALTER TABLE public.buslines ENABLE ROW LEVEL SECURITY;

-- ========================
-- FLIGHTS
-- ========================
CREATE TABLE public.flights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID NOT NULL REFERENCES public.countries(id),
  city_id UUID REFERENCES public.cities(id),
  flight_code TEXT UNIQUE NOT NULL,
  from_city TEXT NOT NULL DEFAULT 'Yangon',
  to_city TEXT NOT NULL,
  depart_time TIMESTAMPTZ NOT NULL,
  arrive_time TIMESTAMPTZ NOT NULL,
  price_per_adult NUMERIC NOT NULL,
  price_per_child NUMERIC NOT NULL,
  seats_available INT NOT NULL,
  type flight_type NOT NULL
);
ALTER TABLE public.flights ENABLE ROW LEVEL SECURITY;

-- ========================
-- FLIGHT_AIRLINES
-- ========================
CREATE TABLE public.flight_airlines (
  flight_id UUID NOT NULL REFERENCES public.flights(id) ON DELETE CASCADE,
  airline_id UUID NOT NULL REFERENCES public.airlines(id),
  PRIMARY KEY (flight_id, airline_id)
);
ALTER TABLE public.flight_airlines ENABLE ROW LEVEL SECURITY;

-- ========================
-- BUSES
-- ========================
CREATE TABLE public.buses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID NOT NULL REFERENCES public.countries(id),
  city_id UUID NOT NULL REFERENCES public.cities(id),
  bus_code TEXT UNIQUE NOT NULL,
  from_city TEXT NOT NULL DEFAULT 'Yangon',
  to_city TEXT NOT NULL,
  depart_time TIMESTAMPTZ NOT NULL,
  arrive_time TIMESTAMPTZ NOT NULL,
  price_per_adult NUMERIC NOT NULL,
  price_per_child NUMERIC NOT NULL,
  seats_available INT NOT NULL
);
ALTER TABLE public.buses ENABLE ROW LEVEL SECURITY;

-- ========================
-- BUS_BUSLINES
-- ========================
CREATE TABLE public.bus_buslines (
  bus_id UUID NOT NULL REFERENCES public.buses(id) ON DELETE CASCADE,
  busline_id UUID NOT NULL REFERENCES public.buslines(id),
  PRIMARY KEY (bus_id, busline_id)
);
ALTER TABLE public.bus_buslines ENABLE ROW LEVEL SECURITY;

-- ========================
-- PACKAGES
-- ========================
CREATE TABLE public.packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  package_type package_type NOT NULL,
  destination_city_id UUID NOT NULL REFERENCES public.cities(id),
  duration_days INT NOT NULL,
  includes_hotel BOOLEAN NOT NULL DEFAULT true,
  includes_transportation BOOLEAN NOT NULL DEFAULT true,
  includes_round_trip BOOLEAN NOT NULL DEFAULT false,
  includes_meals BOOLEAN NOT NULL DEFAULT false,
  transport_allowed transport_allowed NOT NULL DEFAULT 'FLIGHT_OR_BUS',
  hotel_price_per_night NUMERIC NOT NULL DEFAULT 0,
  meals_price_adult_per_day NUMERIC NOT NULL DEFAULT 0,
  meals_price_child_per_day NUMERIC NOT NULL DEFAULT 0,
  transportation_base NUMERIC NOT NULL DEFAULT 0,
  min_budget NUMERIC NOT NULL DEFAULT 0,
  base_package_fee NUMERIC NOT NULL DEFAULT 0,
  recommended_adults INT NOT NULL DEFAULT 2,
  recommended_children INT NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  cover_photo_path TEXT NOT NULL DEFAULT ''
);
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;

-- ========================
-- PACKAGE_HOTELS
-- ========================
CREATE TABLE public.package_hotels (
  package_id UUID NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  hotel_id UUID NOT NULL REFERENCES public.hotels(id),
  PRIMARY KEY (package_id, hotel_id)
);
ALTER TABLE public.package_hotels ENABLE ROW LEVEL SECURITY;

-- ========================
-- PACKAGE_PLACES
-- ========================
CREATE TABLE public.package_places (
  package_id UUID NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  place_id UUID NOT NULL REFERENCES public.places(id),
  PRIMARY KEY (package_id, place_id)
);
ALTER TABLE public.package_places ENABLE ROW LEVEL SECURITY;

-- ========================
-- PACKAGE_TRANSPORT_OPTIONS
-- ========================
CREATE TABLE public.package_transport_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id UUID NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  transport_type transport_type NOT NULL,
  flight_id UUID REFERENCES public.flights(id),
  bus_id UUID REFERENCES public.buses(id),
  CONSTRAINT transport_option_check CHECK (
    (transport_type = 'FLIGHT' AND flight_id IS NOT NULL AND bus_id IS NULL) OR
    (transport_type = 'BUS' AND bus_id IS NOT NULL AND flight_id IS NULL)
  )
);
ALTER TABLE public.package_transport_options ENABLE ROW LEVEL SECURITY;

-- ========================
-- PACKAGE_ROUTES (multi-country)
-- ========================
CREATE TABLE public.package_routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id UUID NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  day_order INT NOT NULL,
  country_id UUID NOT NULL REFERENCES public.countries(id),
  city_id UUID NOT NULL REFERENCES public.cities(id)
);
ALTER TABLE public.package_routes ENABLE ROW LEVEL SECURITY;

-- ========================
-- OFFERS
-- ========================
CREATE TABLE public.offers (
  code TEXT PRIMARY KEY,
  points_cost INT NOT NULL,
  type offer_type NOT NULL,
  value NUMERIC NOT NULL
);
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;

-- Seed offers
INSERT INTO public.offers (code, points_cost, type, value) VALUES
  ('PTS500', 500, 'FLAT', 50),
  ('PTS1000', 1000, 'PERCENT', 0.05),
  ('PTS2000', 2000, 'PERCENT', 0.10);

-- ========================
-- BOOKINGS
-- ========================
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  destination_city_id UUID NOT NULL REFERENCES public.cities(id),
  booking_type booking_type NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  nights INT NOT NULL,
  adults INT NOT NULL,
  children INT NOT NULL DEFAULT 0,
  passenger_total INT NOT NULL,
  selected_transport transport_type NOT NULL,
  selected_flight_id UUID REFERENCES public.flights(id),
  selected_bus_id UUID REFERENCES public.buses(id),
  selected_package_id UUID REFERENCES public.packages(id),
  selected_hotel_id UUID NOT NULL REFERENCES public.hotels(id),
  tier_at_booking tier_type NOT NULL DEFAULT 'BRONZE',
  points_earned INT NOT NULL DEFAULT 0,
  offer_code TEXT,
  offer_points_spent INT NOT NULL DEFAULT 0,
  subtotal NUMERIC NOT NULL,
  discount_amount NUMERIC NOT NULL DEFAULT 0,
  offer_discount_amount NUMERIC NOT NULL DEFAULT 0,
  final_total NUMERIC NOT NULL,
  status booking_status NOT NULL DEFAULT 'PAID',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- ========================
-- CANCELLATION_REQUESTS
-- ========================
CREATE TABLE public.cancellation_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id),
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  reason TEXT NOT NULL,
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status cancel_status NOT NULL DEFAULT 'PENDING',
  fee_amount NUMERIC NOT NULL DEFAULT 0,
  decision_note TEXT,
  decided_at TIMESTAMPTZ,
  decided_by UUID REFERENCES public.profiles(id)
);
ALTER TABLE public.cancellation_requests ENABLE ROW LEVEL SECURITY;

-- ========================
-- AUTH TRIGGER: auto-create profile + membership + role on signup
-- ========================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', 'New User'));

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'customer');

  INSERT INTO public.membership (user_id, points, tier)
  VALUES (NEW.id, 0, 'BRONZE');

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ========================
-- RLS POLICIES
-- ========================

-- Profiles: own read/update
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- User Roles: own read, admin read all
CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Membership: own read
CREATE POLICY "Users can view own membership" ON public.membership FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all memberships" ON public.membership FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Read-only for all authenticated: countries, cities, hotels, places, airlines, buslines, flights, buses, packages, offers, junction tables
CREATE POLICY "Authenticated read countries" ON public.countries FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read cities" ON public.cities FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read hotels" ON public.hotels FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read places" ON public.places FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read airlines" ON public.airlines FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read buslines" ON public.buslines FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read flights" ON public.flights FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read flight_airlines" ON public.flight_airlines FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read buses" ON public.buses FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read bus_buslines" ON public.bus_buslines FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read packages" ON public.packages FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read package_hotels" ON public.package_hotels FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read package_places" ON public.package_places FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read package_transport_options" ON public.package_transport_options FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read package_routes" ON public.package_routes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read offers" ON public.offers FOR SELECT TO authenticated USING (true);

-- Admin CRUD on data tables
CREATE POLICY "Admin CRUD countries" ON public.countries FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin CRUD cities" ON public.cities FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin CRUD hotels" ON public.hotels FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin CRUD places" ON public.places FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin CRUD airlines" ON public.airlines FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin CRUD buslines" ON public.buslines FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin CRUD flights" ON public.flights FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin CRUD flight_airlines" ON public.flight_airlines FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin CRUD buses" ON public.buses FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin CRUD bus_buslines" ON public.bus_buslines FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin CRUD packages" ON public.packages FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin CRUD package_hotels" ON public.package_hotels FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin CRUD package_places" ON public.package_places FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin CRUD package_transport_options" ON public.package_transport_options FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin CRUD package_routes" ON public.package_routes FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin CRUD offers" ON public.offers FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Bookings: own read/insert
CREATE POLICY "Users can view own bookings" ON public.bookings FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create bookings" ON public.bookings FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view all bookings" ON public.bookings FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update bookings" ON public.bookings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Cancellation requests: own insert/read
CREATE POLICY "Users can create cancel requests" ON public.cancellation_requests FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view own cancel requests" ON public.cancellation_requests FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all cancel requests" ON public.cancellation_requests FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update cancel requests" ON public.cancellation_requests FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Membership admin update
CREATE POLICY "Admins can update memberships" ON public.membership FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- ========================
-- STORAGE BUCKETS
-- ========================
INSERT INTO storage.buckets (id, name, public) VALUES
  ('country-photos', 'country-photos', true),
  ('city-photos', 'city-photos', true),
  ('hotel-photos', 'hotel-photos', true),
  ('place-photos', 'place-photos', true),
  ('airline-logos', 'airline-logos', true),
  ('busline-logos', 'busline-logos', true),
  ('package-covers', 'package-covers', true);

-- Storage: public read, admin upload
CREATE POLICY "Public read country-photos" ON storage.objects FOR SELECT USING (bucket_id = 'country-photos');
CREATE POLICY "Public read city-photos" ON storage.objects FOR SELECT USING (bucket_id = 'city-photos');
CREATE POLICY "Public read hotel-photos" ON storage.objects FOR SELECT USING (bucket_id = 'hotel-photos');
CREATE POLICY "Public read place-photos" ON storage.objects FOR SELECT USING (bucket_id = 'place-photos');
CREATE POLICY "Public read airline-logos" ON storage.objects FOR SELECT USING (bucket_id = 'airline-logos');
CREATE POLICY "Public read busline-logos" ON storage.objects FOR SELECT USING (bucket_id = 'busline-logos');
CREATE POLICY "Public read package-covers" ON storage.objects FOR SELECT USING (bucket_id = 'package-covers');

CREATE POLICY "Admin upload country-photos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'country-photos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin upload city-photos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'city-photos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin upload hotel-photos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'hotel-photos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin upload place-photos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'place-photos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin upload airline-logos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'airline-logos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin upload busline-logos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'busline-logos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin upload package-covers" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'package-covers' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin update storage" ON storage.objects FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin delete storage" ON storage.objects FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
