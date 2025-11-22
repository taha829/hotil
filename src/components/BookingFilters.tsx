import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";

interface BookingFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  paymentFilter: string;
  onPaymentFilterChange: (value: string) => void;
  onReset: () => void;
}

const BookingFilters = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  paymentFilter,
  onPaymentFilterChange,
  onReset,
}: BookingFiltersProps) => {
  return (
    <div className="flex flex-wrap gap-3 mb-6">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          placeholder="البحث عن نزيل أو رقم غرفة..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pr-10"
        />
      </div>

      <Select value={statusFilter} onValueChange={onStatusFilterChange}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="حالة الحجز" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">جميع الحالات</SelectItem>
          <SelectItem value="confirmed">مؤكد</SelectItem>
          <SelectItem value="checked-in">داخل الفندق</SelectItem>
          <SelectItem value="checked-out">مغادر</SelectItem>
          <SelectItem value="cancelled">ملغي</SelectItem>
        </SelectContent>
      </Select>

      <Select value={paymentFilter} onValueChange={onPaymentFilterChange}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="حالة الدفع" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">جميع الحالات</SelectItem>
          <SelectItem value="paid">مدفوع</SelectItem>
          <SelectItem value="pending">قيد الانتظار</SelectItem>
          <SelectItem value="refunded">مُسترد</SelectItem>
        </SelectContent>
      </Select>

      {(searchTerm || statusFilter !== "all" || paymentFilter !== "all") && (
        <Button variant="ghost" size="icon" onClick={onReset}>
          <X className="w-4 h-4" />
        </Button>
      )}
    </div>
  );
};

export default BookingFilters;
