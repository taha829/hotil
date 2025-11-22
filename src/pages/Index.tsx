import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import StatsCard from "@/components/StatsCard";
import BookingsList from "@/components/BookingsList";
import RoomStatusGrid from "@/components/RoomStatusGrid";
import BookingDialog from "@/components/BookingDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Users, Bed, DollarSign, Plus, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const Index = () => {
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    availableRooms: 0,
    currentGuests: 0,
    revenue: 0,
  });
  const [occupancyRate, setOccupancyRate] = useState(0);
  const [upcomingBookings, setUpcomingBookings] = useState({
    today: 0,
    tomorrow: 0,
    thisWeek: 0,
  });

  useEffect(() => {
    loadRooms();
    loadStats();
  }, []);

  const loadRooms = async () => {
    const { data } = await supabase.from("rooms").select("*");
    setRooms(data || []);
  };

  const loadStats = async () => {
    try {
      const { data: bookingsData } = await supabase.from("bookings").select("*");
      const { data: roomsData } = await supabase.from("rooms").select("*");
      const { data: guestsData } = await supabase.from("guests").select("id");

      const availableRooms = roomsData?.filter((r) => r.status === "available").length || 0;
      const currentGuests = guestsData?.length || 0;
      const revenue = bookingsData
        ?.reduce((sum, b) => sum + Number(b.total_amount || 0), 0) || 0;

      // Calculate occupancy rate
      const totalRooms = roomsData?.length || 1;
      const occupiedRooms = roomsData?.filter((r) => r.status === "occupied" || r.status === "reserved").length || 0;
      const occupancy = Math.round((occupiedRooms / totalRooms) * 100);
      setOccupancyRate(occupancy);

      // Calculate upcoming bookings
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const weekEnd = new Date(today);
      weekEnd.setDate(weekEnd.getDate() + 7);

      const todayBookings = bookingsData?.filter((b) => {
        const checkIn = new Date(b.check_in_date);
        checkIn.setHours(0, 0, 0, 0);
        return checkIn.getTime() === today.getTime();
      }).length || 0;

      const tomorrowBookings = bookingsData?.filter((b) => {
        const checkIn = new Date(b.check_in_date);
        checkIn.setHours(0, 0, 0, 0);
        return checkIn.getTime() === tomorrow.getTime();
      }).length || 0;

      const weekBookings = bookingsData?.filter((b) => {
        const checkIn = new Date(b.check_in_date);
        checkIn.setHours(0, 0, 0, 0);
        return checkIn >= today && checkIn <= weekEnd;
      }).length || 0;

      setUpcomingBookings({
        today: todayBookings,
        tomorrow: tomorrowBookings,
        thisWeek: weekBookings,
      });

      setStats({
        totalBookings: bookingsData?.length || 0,
        availableRooms,
        currentGuests,
        revenue,
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const handleBookingCreated = () => {
    loadRooms();
    loadStats();
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">لوحة التحكم</h1>
            <p className="text-muted-foreground">نظرة عامة على أداء الفندق</p>
          </div>
          <Button variant="premium" size="lg" className="gap-2" onClick={() => setBookingDialogOpen(true)}>
            <Plus className="w-5 h-5" />
            حجز جديد
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="إجمالي الحجوزات"
            value={stats.totalBookings}
            description="إجمالي الحجوزات"
            icon={Calendar}
          />
          <StatsCard
            title="الغرف المتاحة"
            value={stats.availableRooms}
            description={`من أصل ${rooms.length} غرفة`}
            icon={Bed}
          />
          <StatsCard
            title="إجمالي النزلاء"
            value={stats.currentGuests}
            description="نزيل مسجل"
            icon={Users}
          />
          <StatsCard
            title="الإيرادات"
            value={stats.revenue.toFixed(0)}
            description="د.أ إجمالي الحجوزات"
            icon={DollarSign}
            variant="premium"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-md">
            <CardHeader className="border-b border-border">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                معدل الإشغال الشهري
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center space-y-2">
                  <div className="w-16 h-16 rounded-full bg-gradient-accent mx-auto flex items-center justify-center shadow-glow">
                    <span className="text-2xl font-bold text-accent-foreground">{occupancyRate}%</span>
                  </div>
                  <p className="text-sm">معدل الإشغال الحالي</p>
                  <p className="text-xs text-muted-foreground">
                    {stats.availableRooms} غرفة متاحة من {rooms.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardHeader className="border-b border-border">
              <CardTitle>الحجوزات القادمة</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {[
                  { date: "اليوم", count: upcomingBookings.today, color: "bg-success" },
                  { date: "غداً", count: upcomingBookings.tomorrow, color: "bg-primary" },
                  { date: "هذا الأسبوع", count: upcomingBookings.thisWeek, color: "bg-accent" },
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${item.color}`}></div>
                      <span className="text-sm font-medium text-foreground">{item.date}</span>
                    </div>
                    <span className="text-lg font-bold text-foreground">{item.count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Bookings */}
        <BookingsList />

        {/* Room Status */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-foreground">حالة الغرف</h2>
            <Button variant="outline">إدارة الغرف</Button>
          </div>
          <RoomStatusGrid />
        </div>

        {/* Booking Dialog */}
        <BookingDialog
          open={bookingDialogOpen}
          onOpenChange={setBookingDialogOpen}
          rooms={rooms}
          onBookingCreated={handleBookingCreated}
        />
      </div>
    </Layout>
  );
};

export default Index;
