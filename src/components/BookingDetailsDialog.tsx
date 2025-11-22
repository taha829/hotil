import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Calendar, User, DoorOpen, CreditCard, FileText, Phone, Mail } from "lucide-react";

interface BookingDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: any;
}

const getStatusBadge = (status: string) => {
  const statusConfig: Record<string, { label: string; variant: "default" | "success" | "secondary" | "destructive" }> = {
    confirmed: { label: "مؤكد", variant: "default" },
    "checked-in": { label: "داخل الفندق", variant: "success" },
    "checked-out": { label: "مغادر", variant: "secondary" },
    cancelled: { label: "ملغي", variant: "destructive" },
  };

  const config = statusConfig[status] || statusConfig.confirmed;
  return <Badge variant={config.variant}>{config.label}</Badge>;
};

const getPaymentStatusBadge = (status: string) => {
  const statusConfig: Record<string, { label: string; variant: "default" | "success" | "destructive" }> = {
    paid: { label: "مدفوع", variant: "success" },
    pending: { label: "قيد الانتظار", variant: "default" },
    refunded: { label: "مُسترد", variant: "destructive" },
  };

  const config = statusConfig[status] || statusConfig.pending;
  return <Badge variant={config.variant}>{config.label}</Badge>;
};

const BookingDetailsDialog = ({ open, onOpenChange, booking }: BookingDetailsDialogProps) => {
  if (!booking) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>تفاصيل الحجز</span>
            <div className="flex gap-2">
              {getStatusBadge(booking.booking_status)}
              {getPaymentStatusBadge(booking.payment_status)}
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Booking Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              معلومات الحجز
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">تاريخ الوصول</p>
                <p className="font-medium">
                  {format(new Date(booking.check_in_date), "PPP", { locale: ar })}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">تاريخ المغادرة</p>
                <p className="font-medium">
                  {format(new Date(booking.check_out_date), "PPP", { locale: ar })}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">عدد النزلاء</p>
                <p className="font-medium">{booking.number_of_guests} نزيل</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">المبلغ الإجمالي</p>
                <p className="font-medium text-lg text-primary">{booking.total_amount} د.أ</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Room Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <DoorOpen className="w-5 h-5 text-primary" />
              معلومات الغرفة
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">رقم الغرفة</p>
                <p className="font-medium">{booking.rooms.room_number}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">نوع الغرفة</p>
                <p className="font-medium">{booking.rooms.room_type}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Guest Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              معلومات النزيل
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">{booking.guests.full_name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">{booking.guests.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">{booking.guests.email}</span>
              </div>
              {booking.guests.nationality && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">الجنسية</p>
                  <p className="font-medium">{booking.guests.nationality}</p>
                </div>
              )}
              {booking.guests.id_number && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">رقم الهوية</p>
                  <p className="font-medium">{booking.guests.id_number}</p>
                </div>
              )}
            </div>
          </div>

          {booking.special_requests && (
            <>
              <Separator />
              <div className="space-y-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  طلبات خاصة
                </h3>
                <p className="text-muted-foreground">{booking.special_requests}</p>
              </div>
            </>
          )}

          <div className="flex gap-3 justify-end pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              إغلاق
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BookingDetailsDialog;
