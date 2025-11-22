import { useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import RoomStatusGrid from "@/components/RoomStatusGrid";
import RoomDialog from "@/components/RoomDialog";

const Rooms = () => {
  const [showDialog, setShowDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSuccess = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">إدارة الغرف</h1>
            <p className="text-muted-foreground">عرض وإدارة جميع غرف الفندق</p>
          </div>
          <Button
            variant="premium"
            size="lg"
            className="gap-2"
            onClick={() => setShowDialog(true)}
          >
            <Plus className="w-5 h-5" />
            إضافة غرفة
          </Button>
        </div>

        <RoomStatusGrid key={refreshKey} />

        <RoomDialog
          open={showDialog}
          onOpenChange={setShowDialog}
          onSuccess={handleSuccess}
        />
      </div>
    </Layout>
  );
};

export default Rooms;
