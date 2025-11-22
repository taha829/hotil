import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Bed, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Room {
  id: string;
  room_number: string;
  room_type: string;
  status: string;
  capacity: number;
  floor: number;
}

const getStatusConfig = (status: string) => {
  const configs: Record<string, { label: string; variant: "success" | "destructive" | "warning" | "default"; bgClass: string }> = {
    available: {
      label: "متاحة",
      variant: "success",
      bgClass: "bg-success/10 hover:bg-success/20 border-success/20",
    },
    occupied: {
      label: "محجوزة",
      variant: "destructive",
      bgClass: "bg-destructive/10 hover:bg-destructive/20 border-destructive/20",
    },
    maintenance: {
      label: "صيانة",
      variant: "warning",
      bgClass: "bg-warning/10 hover:bg-warning/20 border-warning/20",
    },
    reserved: {
      label: "محجوزة مسبقاً",
      variant: "default",
      bgClass: "bg-primary/10 hover:bg-primary/20 border-primary/20",
    },
  };

  return configs[status] || configs.available;
};

const RoomStatusGrid = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    try {
      const { data, error } = await supabase
        .from("rooms")
        .select("*")
        .order("floor", { ascending: true })
        .order("room_number", { ascending: true });

      if (error) throw error;
      setRooms(data || []);
    } catch (error) {
      console.error("Error loading rooms:", error);
    } finally {
      setLoading(false);
    }
  };

  const groupedRooms = rooms.reduce((acc, room) => {
    if (!acc[room.floor]) acc[room.floor] = [];
    acc[room.floor].push(room);
    return acc;
  }, {} as Record<number, Room[]>);

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">جاري تحميل الغرف...</p>
      </div>
    );
  }

  if (rooms.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">لا توجد غرف متاحة</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {Object.entries(groupedRooms)
        .sort(([a], [b]) => Number(a) - Number(b))
        .map(([floor, rooms]) => (
          <div key={floor}>
            <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-sm font-bold">
                {floor}
              </span>
              الطابق {floor}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {rooms.map((room) => {
                const statusConfig = getStatusConfig(room.status);
                return (
                  <Card
                    key={room.id}
                    className={cn(
                      "cursor-pointer transition-all duration-300 hover:shadow-md",
                      statusConfig.bgClass
                    )}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="text-xl font-bold text-foreground">{room.room_number}</h4>
                          <p className="text-xs text-muted-foreground">{room.room_type}</p>
                        </div>
                        <Badge variant={statusConfig.variant} className="text-xs">
                          {statusConfig.label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          <span>{room.capacity}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Bed className="w-3 h-3" />
                          <span>غرفة {room.capacity > 2 ? "عائلية" : "عادية"}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}
    </div>
  );
};

export default RoomStatusGrid;
