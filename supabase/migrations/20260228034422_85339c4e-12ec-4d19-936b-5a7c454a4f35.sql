
-- Add permissive policies for anon users to browse travel data
CREATE POLICY "Public read countries" ON public.countries FOR SELECT TO anon USING (true);
CREATE POLICY "Public read cities" ON public.cities FOR SELECT TO anon USING (true);
CREATE POLICY "Public read packages" ON public.packages FOR SELECT TO anon USING (true);
CREATE POLICY "Public read hotels" ON public.hotels FOR SELECT TO anon USING (true);
CREATE POLICY "Public read places" ON public.places FOR SELECT TO anon USING (true);
