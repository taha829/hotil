import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Hotel, Bell, Shield, Palette, Globe, DollarSign, Save } from "lucide-react";
import { toast } from "sonner";

const Settings = () => {
  const [hotelSettings, setHotelSettings] = useState({
    name: "فندق العقبة",
    email: "info@hotelaqaba.com",
    phone: "+962 3 201 0000",
    address: "العقبة، الأردن",
    currency: "JOD",
    taxRate: "16",
  });

  const [notifications, setNotifications] = useState({
    emailBooking: true,
    emailCheckIn: true,
    emailCheckOut: false,
    smsBooking: false,
    smsReminder: true,
  });

  const [systemSettings, setSystemSettings] = useState({
    autoCheckOut: true,
    maintenanceMode: false,
    allowOnlineBooking: true,
    requireDeposit: true,
  });

  const handleSaveHotel = () => {
    toast.success("تم حفظ إعدادات الفندق بنجاح");
  };

  const handleSaveNotifications = () => {
    toast.success("تم حفظ إعدادات الإشعارات بنجاح");
  };

  const handleSaveSystem = () => {
    toast.success("تم حفظ إعدادات النظام بنجاح");
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">الإعدادات</h1>
          <p className="text-muted-foreground">إدارة إعدادات النظام والفندق</p>
        </div>

        <Tabs defaultValue="hotel" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto">
            <TabsTrigger value="hotel" className="gap-2">
              <Hotel className="w-4 h-4" />
              <span className="hidden sm:inline">الفندق</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2">
              <Bell className="w-4 h-4" />
              <span className="hidden sm:inline">الإشعارات</span>
            </TabsTrigger>
            <TabsTrigger value="system" className="gap-2">
              <Shield className="w-4 h-4" />
              <span className="hidden sm:inline">النظام</span>
            </TabsTrigger>
            <TabsTrigger value="appearance" className="gap-2">
              <Palette className="w-4 h-4" />
              <span className="hidden sm:inline">المظهر</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="hotel" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hotel className="w-5 h-5" />
                  معلومات الفندق
                </CardTitle>
                <CardDescription>تحديث معلومات الفندق الأساسية</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hotelName">اسم الفندق</Label>
                    <Input
                      id="hotelName"
                      value={hotelSettings.name}
                      onChange={(e) => setHotelSettings({ ...hotelSettings, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hotelEmail">البريد الإلكتروني</Label>
                    <Input
                      id="hotelEmail"
                      type="email"
                      value={hotelSettings.email}
                      onChange={(e) => setHotelSettings({ ...hotelSettings, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hotelPhone">رقم الهاتف</Label>
                    <Input
                      id="hotelPhone"
                      value={hotelSettings.phone}
                      onChange={(e) => setHotelSettings({ ...hotelSettings, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hotelAddress">العنوان</Label>
                    <Input
                      id="hotelAddress"
                      value={hotelSettings.address}
                      onChange={(e) => setHotelSettings({ ...hotelSettings, address: e.target.value })}
                    />
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="currency" className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      العملة
                    </Label>
                    <Input
                      id="currency"
                      value={hotelSettings.currency}
                      onChange={(e) => setHotelSettings({ ...hotelSettings, currency: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="taxRate">نسبة الضريبة (%)</Label>
                    <Input
                      id="taxRate"
                      type="number"
                      value={hotelSettings.taxRate}
                      onChange={(e) => setHotelSettings({ ...hotelSettings, taxRate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button onClick={handleSaveHotel} className="gap-2">
                    <Save className="w-4 h-4" />
                    حفظ التغييرات
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  إعدادات الإشعارات
                </CardTitle>
                <CardDescription>إدارة إشعارات البريد الإلكتروني والرسائل النصية</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-foreground">إشعارات البريد الإلكتروني</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>حجز جديد</Label>
                        <p className="text-sm text-muted-foreground">إرسال بريد عند إنشاء حجز جديد</p>
                      </div>
                      <Switch
                        checked={notifications.emailBooking}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, emailBooking: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>تسجيل الوصول</Label>
                        <p className="text-sm text-muted-foreground">إرسال بريد عند تسجيل وصول النزيل</p>
                      </div>
                      <Switch
                        checked={notifications.emailCheckIn}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, emailCheckIn: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>تسجيل المغادرة</Label>
                        <p className="text-sm text-muted-foreground">إرسال بريد عند مغادرة النزيل</p>
                      </div>
                      <Switch
                        checked={notifications.emailCheckOut}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, emailCheckOut: checked })}
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h3 className="font-semibold text-foreground">الرسائل النصية (SMS)</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>تأكيد الحجز</Label>
                        <p className="text-sm text-muted-foreground">إرسال رسالة نصية لتأكيد الحجز</p>
                      </div>
                      <Switch
                        checked={notifications.smsBooking}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, smsBooking: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>تذكير الوصول</Label>
                        <p className="text-sm text-muted-foreground">إرسال تذكير قبل موعد الوصول بيوم</p>
                      </div>
                      <Switch
                        checked={notifications.smsReminder}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, smsReminder: checked })}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button onClick={handleSaveNotifications} className="gap-2">
                    <Save className="w-4 h-4" />
                    حفظ التغييرات
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="system" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  إعدادات النظام
                </CardTitle>
                <CardDescription>إدارة إعدادات النظام والأمان</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>تسجيل المغادرة التلقائي</Label>
                      <p className="text-sm text-muted-foreground">تسجيل مغادرة تلقائي عند انتهاء موعد الحجز</p>
                    </div>
                    <Switch
                      checked={systemSettings.autoCheckOut}
                      onCheckedChange={(checked) => setSystemSettings({ ...systemSettings, autoCheckOut: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>وضع الصيانة</Label>
                      <p className="text-sm text-muted-foreground">تعطيل الحجوزات الجديدة مؤقتاً</p>
                    </div>
                    <Switch
                      checked={systemSettings.maintenanceMode}
                      onCheckedChange={(checked) => setSystemSettings({ ...systemSettings, maintenanceMode: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>الحجز الإلكتروني</Label>
                      <p className="text-sm text-muted-foreground">السماح بالحجوزات عبر الإنترنت</p>
                    </div>
                    <Switch
                      checked={systemSettings.allowOnlineBooking}
                      onCheckedChange={(checked) => setSystemSettings({ ...systemSettings, allowOnlineBooking: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>طلب عربون</Label>
                      <p className="text-sm text-muted-foreground">طلب دفع عربون عند الحجز</p>
                    </div>
                    <Switch
                      checked={systemSettings.requireDeposit}
                      onCheckedChange={(checked) => setSystemSettings({ ...systemSettings, requireDeposit: checked })}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button onClick={handleSaveSystem} className="gap-2">
                    <Save className="w-4 h-4" />
                    حفظ التغييرات
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appearance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  إعدادات المظهر
                </CardTitle>
                <CardDescription>تخصيص مظهر النظام</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Globe className="w-4 h-4" />
                      اللغة
                    </Label>
                    <div className="grid grid-cols-2 gap-4">
                      <Button variant="outline" className="justify-start">العربية</Button>
                      <Button variant="ghost" className="justify-start">English</Button>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <Label>الوضع</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <Button variant="outline" className="justify-start">فاتح</Button>
                      <Button variant="ghost" className="justify-start">داكن</Button>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button className="gap-2">
                    <Save className="w-4 h-4" />
                    حفظ التغييرات
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Settings;
