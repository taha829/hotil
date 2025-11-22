import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon, ChevronRight, ChevronLeft } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface Room {
  id: string;
  room_number: string;
  room_type: string;
  capacity: number;
  price_per_night: number;
  status: string;
}

interface BookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rooms?: Room[];
  onBookingCreated?: () => void;
}

type Step = 1 | 2 | 3;

const BookingDialog = ({ open, onOpenChange, rooms: propRooms, onBookingCreated }: BookingDialogProps) => {
  const [rooms, setRooms] = useState<Room[]>(propRooms || []);
  const [step, setStep] = useState<Step>(1);
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [checkInDate, setCheckInDate] = useState<Date>();
  const [checkOutDate, setCheckOutDate] = useState<Date>();
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestIdNumber, setGuestIdNumber] = useState("");
  const [numberOfGuests, setNumberOfGuests] = useState("1");
  const [specialRequests, setSpecialRequests] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (open && !propRooms) {
      loadRooms();
    } else if (propRooms) {
      setRooms(propRooms);
    }
  }, [open, propRooms]);

  const loadRooms = async () => {
    try {
      const { data, error } = await supabase
        .from("rooms")
        .select("*")
        .eq("status", "available")
        .order("room_number");

      if (error) throw error;
      setRooms(data || []);
    } catch (error) {
      console.error("Error loading rooms:", error);
    }
  };

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);
  const availableRooms = rooms.filter((r) => r.status === "available");

  const calculateTotalAmount = () => {
    if (!selectedRoom || !checkInDate || !checkOutDate) return 0;
    const days = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
    return days * Number(selectedRoom.price_per_night);
  };

  const handleNextStep = () => {
    if (step === 1 && !selectedRoomId) {
      toast({ title: "⚠️ تنبيه", description: "يرجى اختيار غرفة للمتابعة", variant: "destructive" });
      return;
    }
    if (step === 2) {
      if (!checkInDate || !checkOutDate) {
        toast({ title: "⚠️ تنبيه", description: "يرجى تحديد تواريخ الإقامة", variant: "destructive" });
        return;
      }
      if (checkInDate >= checkOutDate) {
        toast({ title: "⚠️ تنبيه", description: "تاريخ المغادرة يجب أن يكون بعد تاريخ الوصول", variant: "destructive" });
        return;
      }
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (checkInDate < today) {
        toast({ title: "⚠️ تنبيه", description: "لا يمكن اختيار تاريخ وصول في الماضي", variant: "destructive" });
        return;
      }
    }
    if (step < 3) setStep((prev) => (prev + 1) as Step);
  };

  const handlePreviousStep = () => {
    if (step > 1) setStep((prev) => (prev - 1) as Step);
  };

  const handleSubmit = async () => {
    // Validation
    if (!guestName.trim()) {
      toast({ title: "خطأ", description: "يرجى إدخال اسم النزيل", variant: "destructive" });
      return;
    }
    
    if (!guestEmail.trim() || !guestEmail.includes('@')) {
      toast({ title: "خطأ", description: "يرجى إدخال بريد إلكتروني صحيح", variant: "destructive" });
      return;
    }
    
    if (!guestPhone.trim()) {
      toast({ title: "خطأ", description: "يرجى إدخال رقم الهاتف", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      // Create guest
      const { data: guestData, error: guestError } = await supabase
        .from("guests")
        .insert({
          full_name: guestName.trim(),
          email: guestEmail.trim().toLowerCase(),
          phone: guestPhone.trim(),
          id_number: guestIdNumber?.trim() || null,
        })
        .select()
        .single();

      if (guestError) {
        if (guestError.code === '23505') {
          toast({ title: "خطأ", description: "هذا البريد الإلكتروني مسجل مسبقاً", variant: "destructive" });
          return;
        }
        throw guestError;
      }

      // Create booking
      const { error: bookingError } = await supabase.from("bookings").insert({
        guest_id: guestData.id,
        room_id: selectedRoomId,
        check_in_date: format(checkInDate!, "yyyy-MM-dd"),
        check_out_date: format(checkOutDate!, "yyyy-MM-dd"),
        number_of_guests: parseInt(numberOfGuests),
        total_amount: calculateTotalAmount(),
        special_requests: specialRequests?.trim() || null,
      });

      if (bookingError) throw bookingError;

      // Update room status
      await supabase.from("rooms").update({ status: "reserved" }).eq("id", selectedRoomId);

      toast({ 
        title: "✅ نجح الحجز", 
        description: `تم حجز الغرفة ${selectedRoom?.room_number} بنجاح`,
        duration: 5000
      });
      
      if (onBookingCreated) {
        onBookingCreated();
      }
      onOpenChange(false);
      resetForm();
    } catch (error: any) {
      console.error("Error creating booking:", error);
      const errorMessage = error?.message || "حدث خطأ غير متوقع";
      toast({ 
        title: "❌ فشل إنشاء الحجز", 
        description: errorMessage,
        variant: "destructive",
        duration: 5000
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setSelectedRoomId("");
    setCheckInDate(undefined);
    setCheckOutDate(undefined);
    setGuestName("");
    setGuestEmail("");
    setGuestPhone("");
    setGuestIdNumber("");
    setNumberOfGuests("1");
    setSpecialRequests("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">حجز جديد - الخطوة {step} من 3</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress bar */}
          <div className="flex gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={cn(
                  "flex-1 h-2 rounded-full transition-colors",
                  s <= step ? "bg-accent" : "bg-muted"
                )}
              />
            ))}
          </div>

          {/* Step 1: Select Room */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">اختر الغرفة</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {availableRooms.map((room) => (
                  <div
                    key={room.id}
                    onClick={() => setSelectedRoomId(room.id)}
                    className={cn(
                      "p-4 border-2 rounded-lg cursor-pointer transition-all hover:shadow-md",
                      selectedRoomId === room.id
                        ? "border-accent bg-accent/10"
                        : "border-border hover:border-accent/50"
                    )}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-bold text-lg">{room.room_number}</h4>
                        <p className="text-sm text-muted-foreground">{room.room_type}</p>
                      </div>
                      <p className="font-bold text-accent">{room.price_per_night} د.أ/ليلة</p>
                    </div>
                    <p className="text-sm text-muted-foreground">السعة: {room.capacity} أشخاص</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Select Dates */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">اختر التواريخ</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>تاريخ الوصول</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-right font-normal",
                          !checkInDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="ml-2 h-4 w-4" />
                        {checkInDate ? format(checkInDate, "PPP", { locale: ar }) : "اختر التاريخ"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={checkInDate}
                        onSelect={setCheckInDate}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>تاريخ المغادرة</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-right font-normal",
                          !checkOutDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="ml-2 h-4 w-4" />
                        {checkOutDate ? format(checkOutDate, "PPP", { locale: ar }) : "اختر التاريخ"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={checkOutDate}
                        onSelect={setCheckOutDate}
                        disabled={(date) => !checkInDate || date <= checkInDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="space-y-2">
                <Label>عدد النزلاء</Label>
                <Select value={numberOfGuests} onValueChange={setNumberOfGuests}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4].map((num) => (
                      <SelectItem key={num} value={num.toString()}>
                        {num} {num === 1 ? "شخص" : "أشخاص"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {checkInDate && checkOutDate && (
                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">المبلغ الإجمالي:</span>
                    <span className="text-2xl font-bold text-accent">{calculateTotalAmount()} د.أ</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Guest Information */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">معلومات النزيل</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="guestName">الاسم الكامل *</Label>
                  <Input
                    id="guestName"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="أدخل الاسم الكامل"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="guestEmail">البريد الإلكتروني *</Label>
                    <Input
                      id="guestEmail"
                      type="email"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="example@email.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="guestPhone">رقم الجوال *</Label>
                    <Input
                      id="guestPhone"
                      type="tel"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="05xxxxxxxx"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="guestIdNumber">رقم الهوية</Label>
                  <Input
                    id="guestIdNumber"
                    value={guestIdNumber}
                    onChange={(e) => setGuestIdNumber(e.target.value)}
                    placeholder="رقم الهوية الوطنية أو الإقامة"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="specialRequests">طلبات خاصة</Label>
                  <Textarea
                    id="specialRequests"
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="أي طلبات أو ملاحظات خاصة..."
                    rows={3}
                  />
                </div>

                <div className="p-4 bg-gradient-subtle rounded-lg border border-accent/20">
                  <h4 className="font-semibold mb-3">ملخص الحجز</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">الغرفة:</span>
                      <span className="font-medium">
                        {selectedRoom?.room_number} - {selectedRoom?.room_type}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">الوصول:</span>
                      <span className="font-medium">
                        {checkInDate && format(checkInDate, "PPP", { locale: ar })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">المغادرة:</span>
                      <span className="font-medium">
                        {checkOutDate && format(checkOutDate, "PPP", { locale: ar })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">عدد النزلاء:</span>
                      <span className="font-medium">{numberOfGuests}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-accent/20">
                      <span className="font-semibold">المبلغ الإجمالي:</span>
                      <span className="text-lg font-bold text-accent">{calculateTotalAmount()} د.أ</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-4 border-t border-border">
            <Button variant="outline" onClick={handlePreviousStep} disabled={step === 1 || loading}>
              <ChevronRight className="w-4 h-4 ml-2" />
              السابق
            </Button>

            {step < 3 ? (
              <Button onClick={handleNextStep} variant="premium">
                التالي
                <ChevronLeft className="w-4 h-4 mr-2" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={loading} variant="success">
                {loading ? "جاري الحفظ..." : "تأكيد الحجز"}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BookingDialog;
