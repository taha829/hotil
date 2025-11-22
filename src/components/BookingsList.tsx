import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

interface Booking {
  id: string;
  guest_id: string;
  room_id: string;
  check_in_date: string;
  check_out_date: string;
  booking_status: string;
  total_amount: number;
  guests: {
    full_name: string;
  };
  rooms: {
    room_number: string;
  };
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

const BookingsList = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const { data, error } = await supabase
        .from("bookings")
        .select(`
          *,
          guests (full_name),
          rooms (room_number)
        `)
        .order("created_at", { ascending: false })
        .limit(5);

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error("Error loading bookings:", error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <Card className="shadow-md">
      <CardHeader className="border-b border-border">
        <div className="flex items-center justify-between">
          <CardTitle>الحجوزات الأخيرة</CardTitle>
          <Button variant="outline" size="sm">عرض الكل</Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground">اسم النزيل</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground">رقم الغرفة</th>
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
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">
                    لا توجد حجوزات
                  </td>
                </tr>
              ) : (
                bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{booking.guests.full_name}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{booking.rooms.room_number}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {format(new Date(booking.check_in_date), "PPP", { locale: ar })}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {format(new Date(booking.check_out_date), "PPP", { locale: ar })}
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(booking.booking_status)}</td>
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{booking.total_amount} د.أ</td>
                  <td className="px-6 py-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Eye className="w-4 h-4 ml-2" />
                          عرض التفاصيل
                        </DropdownMenuItem>
                        <DropdownMenuItem>تعديل</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">إلغاء</DropdownMenuItem>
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
  );
};

export default BookingsList;
