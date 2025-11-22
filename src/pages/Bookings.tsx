import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import BookingDialog from "@/components/BookingDialog";
import BookingDetailsDialog from "@/components/BookingDetailsDialog";
import BookingFilters from "@/components/BookingFilters";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Eye, MoreVertical, Edit, XCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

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

const Bookings = () => {
  const [showDialog, setShowDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  useEffect(() => {
    loadBookings();
    loadRooms();
  }, []);

  const loadRooms = async () => {
    try {
      const { data, error } = await supabase
        .from("rooms")
        .select("*")
        .order("room_number");

      if (error) throw error;
      setRooms(data || []);
    } catch (error) {
      console.error("Error loading rooms:", error);
    }
  };

  const loadBookings = async () => {
    try {
      const { data, error } = await supabase
        .from("bookings")
        .select(`
          *,
          guests (full_name, phone, email, nationality, id_number),
          rooms (room_number, room_type)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error("Error loading bookings:", error);
      toast.error("حدث خطأ أثناء تحميل الحجوزات");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      const { error } = await supabase
        .from("bookings")
        .update({ booking_status: "cancelled" })
        .eq("id", bookingId);

      if (error) throw error;
      toast.success("تم إلغاء الحجز بنجاح");
      loadBookings();
    } catch (error) {
      console.error("Error cancelling booking:", error);
      toast.error("حدث خطأ أثناء إلغاء الحجز");
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      booking.guests.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.rooms.room_number.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || booking.booking_status === statusFilter;
    const matchesPayment = paymentFilter === "all" || booking.payment_status === paymentFilter;
    return matchesSearch && matchesStatus && matchesPayment;
  });

  const handleReset = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setPaymentFilter("all");
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">إدارة الحجوزات</h1>
            <p className="text-muted-foreground">عرض وإدارة جميع حجوزات الفندق</p>
          </div>
          <Button
            variant="premium"
            size="lg"
            className="gap-2"
            onClick={() => setShowDialog(true)}
          >
            <Plus className="w-5 h-5" />
            حجز جديد
          </Button>
        </div>

        <BookingFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          paymentFilter={paymentFilter}
          onPaymentFilterChange={setPaymentFilter}
          onReset={handleReset}
        />

        <Card className="shadow-md">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground">النزيل</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground">الغرفة</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground">تاريخ الوصول</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground">تاريخ المغادرة</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground">الحالة</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground">المبلغ</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">
                        جاري التحميل...
                      </td>
                    </tr>
                  ) : filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">
                        لا توجد حجوزات
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-foreground">
                          {booking.guests.full_name}
                        </td>
                        <td className="px-6 py-4 text-sm text-muted-foreground">
                          {booking.rooms.room_number}
                        </td>
                        <td className="px-6 py-4 text-sm text-muted-foreground">
                          {format(new Date(booking.check_in_date), "PPP", { locale: ar })}
                        </td>
                        <td className="px-6 py-4 text-sm text-muted-foreground">
                          {format(new Date(booking.check_out_date), "PPP", { locale: ar })}
                        </td>
                        <td className="px-6 py-4">{getStatusBadge(booking.booking_status)}</td>
                        <td className="px-6 py-4 text-sm font-medium text-foreground">
                          {booking.total_amount} د.أ
                        </td>
                        <td className="px-6 py-4">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedBooking(booking);
                                  setShowDetailsDialog(true);
                                }}
                              >
                                <Eye className="w-4 h-4 ml-2" />
                                عرض التفاصيل
                              </DropdownMenuItem>
                              {booking.booking_status !== "cancelled" && (
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => handleCancelBooking(booking.id)}
                                >
                                  <XCircle className="w-4 h-4 ml-2" />
                                  إلغاء الحجز
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <BookingDialog
          open={showDialog}
          onOpenChange={setShowDialog}
          rooms={rooms}
          onBookingCreated={loadBookings}
        />

        <BookingDetailsDialog
          open={showDetailsDialog}
          onOpenChange={setShowDetailsDialog}
          booking={selectedBooking}
        />
      </div>
    </Layout>
  );
};

export default Bookings;
