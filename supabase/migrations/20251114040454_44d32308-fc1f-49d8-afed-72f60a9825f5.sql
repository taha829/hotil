-- Create rooms table
CREATE TABLE public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_number TEXT NOT NULL UNIQUE,
  room_type TEXT NOT NULL,
  capacity INTEGER NOT NULL,
  floor INTEGER NOT NULL,
  price_per_night DECIMAL(10, 2) NOT NULL,
  description TEXT,
  amenities TEXT[],
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'maintenance', 'reserved')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create guests table
CREATE TABLE public.guests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  id_number TEXT,
  nationality TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create bookings table
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_id UUID NOT NULL REFERENCES public.guests(id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  number_of_guests INTEGER NOT NULL DEFAULT 1,
  total_amount DECIMAL(10, 2) NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'partial', 'refunded')),
  booking_status TEXT NOT NULL DEFAULT 'confirmed' CHECK (booking_status IN ('confirmed', 'checked-in', 'checked-out', 'cancelled')),
  special_requests TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT check_dates CHECK (check_out_date > check_in_date)
);

-- Enable RLS
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for rooms (public read, no auth needed for hotel staff system)
CREATE POLICY "Anyone can view rooms"
ON public.rooms FOR SELECT
USING (true);

CREATE POLICY "Anyone can insert rooms"
ON public.rooms FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can update rooms"
ON public.rooms FOR UPDATE
USING (true);

CREATE POLICY "Anyone can delete rooms"
ON public.rooms FOR DELETE
USING (true);

-- RLS Policies for guests
CREATE POLICY "Anyone can view guests"
ON public.guests FOR SELECT
USING (true);

CREATE POLICY "Anyone can insert guests"
ON public.guests FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can update guests"
ON public.guests FOR UPDATE
USING (true);

CREATE POLICY "Anyone can delete guests"
ON public.guests FOR DELETE
USING (true);

-- RLS Policies for bookings
CREATE POLICY "Anyone can view bookings"
ON public.bookings FOR SELECT
USING (true);

CREATE POLICY "Anyone can insert bookings"
ON public.bookings FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can update bookings"
ON public.bookings FOR UPDATE
USING (true);

CREATE POLICY "Anyone can delete bookings"
ON public.bookings FOR DELETE
USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_rooms_updated_at
  BEFORE UPDATE ON public.rooms
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_guests_updated_at
  BEFORE UPDATE ON public.guests
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample rooms
INSERT INTO public.rooms (room_number, room_type, capacity, floor, price_per_night, description, amenities, status) VALUES
('101', 'غرفة مفردة', 1, 1, 45, 'غرفة مريحة بسرير مفرد', ARRAY['واي فاي', 'تلفزيون', 'مكيف'], 'available'),
('102', 'غرفة مزدوجة', 2, 1, 75, 'غرفة واسعة بسريرين', ARRAY['واي فاي', 'تلفزيون', 'مكيف', 'ميني بار'], 'occupied'),
('201', 'جناح ملكي', 4, 2, 180, 'جناح فاخر بإطلالة رائعة', ARRAY['واي فاي', 'تلفزيون', 'مكيف', 'ميني بار', 'جاكوزي'], 'reserved'),
('202', 'غرفة مزدوجة', 2, 2, 75, 'غرفة مريحة بسريرين', ARRAY['واي فاي', 'تلفزيون', 'مكيف'], 'available'),
('301', 'غرفة مفردة', 1, 3, 45, 'غرفة هادئة بسرير مفرد', ARRAY['واي فاي', 'تلفزيون', 'مكيف'], 'maintenance'),
('302', 'جناح عائلي', 4, 3, 150, 'جناح مثالي للعائلات', ARRAY['واي فاي', 'تلفزيون', 'مكيف', 'ميني بار', 'مطبخ صغير'], 'occupied');