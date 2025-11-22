import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface RoomDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room?: any;
  onSuccess?: () => void;
}

const RoomDialog = ({ open, onOpenChange, room, onSuccess }: RoomDialogProps) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    room_number: room?.room_number || "",
    room_type: room?.room_type || "single",
    floor: room?.floor || 1,
    capacity: room?.capacity || 1,
    price_per_night: room?.price_per_night || 0,
    status: room?.status || "available",
    description: room?.description || "",
    amenities: room?.amenities?.join(", ") || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const amenitiesArray = formData.amenities
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const data = {
        room_number: formData.room_number,
        room_type: formData.room_type,
        floor: Number(formData.floor),
        capacity: Number(formData.capacity),
        price_per_night: Number(formData.price_per_night),
        status: formData.status,
        description: formData.description,
        amenities: amenitiesArray,
      };

      if (room) {
        const { error } = await supabase
          .from("rooms")
          .update(data)
          .eq("id", room.id);

        if (error) throw error;
        toast.success("تم تحديث الغرفة بنجاح");
      } else {
        const { error } = await supabase.from("rooms").insert(data);

        if (error) throw error;
        toast.success("تم إضافة الغرفة بنجاح");
      }

      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      console.error("Error saving room:", error);
      toast.error("حدث خطأ أثناء حفظ الغرفة");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{room ? "تعديل الغرفة" : "إضافة غرفة جديدة"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="room_number">رقم الغرفة</Label>
              <Input
                id="room_number"
                value={formData.room_number}
                onChange={(e) =>
                  setFormData({ ...formData, room_number: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="room_type">نوع الغرفة</Label>
              <Select
                value={formData.room_type}
                onValueChange={(value) =>
                  setFormData({ ...formData, room_type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">غرفة فردية</SelectItem>
                  <SelectItem value="double">غرفة مزدوجة</SelectItem>
                  <SelectItem value="suite">جناح</SelectItem>
                  <SelectItem value="deluxe">غرفة فاخرة</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="floor">الطابق</Label>
              <Input
                id="floor"
                type="number"
                min="1"
                value={formData.floor}
                onChange={(e) =>
                  setFormData({ ...formData, floor: Number(e.target.value) })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="capacity">السعة</Label>
              <Input
                id="capacity"
                type="number"
                min="1"
                value={formData.capacity}
                onChange={(e) =>
                  setFormData({ ...formData, capacity: Number(e.target.value) })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price_per_night">السعر لليلة (د.أ)</Label>
              <Input
                id="price_per_night"
                type="number"
                min="0"
                step="0.01"
                value={formData.price_per_night}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    price_per_night: Number(e.target.value),
                  })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">الحالة</Label>
              <Select
                value={formData.status}
                onValueChange={(value) =>
                  setFormData({ ...formData, status: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">متاحة</SelectItem>
                  <SelectItem value="occupied">محجوزة</SelectItem>
                  <SelectItem value="maintenance">صيانة</SelectItem>
                  <SelectItem value="reserved">محجوزة مسبقاً</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">الوصف</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amenities">المرافق (مفصولة بفواصل)</Label>
            <Input
              id="amenities"
              value={formData.amenities}
              onChange={(e) =>
                setFormData({ ...formData, amenities: e.target.value })
              }
              placeholder="واي فاي, تكييف, تلفاز"
            />
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              إلغاء
            </Button>
            <Button type="submit" variant="premium" disabled={loading}>
              {loading ? "جاري الحفظ..." : room ? "تحديث" : "إضافة"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RoomDialog;
