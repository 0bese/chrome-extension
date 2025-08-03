import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Settings,
  Clock,
  Gauge,
  MoreVertical,
  Grid,
  FileImage,
  Menu,
} from "lucide-react";

const iconButtonStyle =
  "text-gray-400 hover:text-white hover:bg-gray-800 rounded-md h-6 w-6";

export const Sidebar = () => {
  return (
    <div className="w-8 bg-[#0a0a0a] border-l border-gray-800 flex flex-col items-center py-3 gap-4">
      <Button variant="ghost" size="icon" className={iconButtonStyle}>
        <Settings className="w-3 h-3" />
      </Button>
      <Button variant="ghost" size="icon" className={iconButtonStyle}>
        <Clock className="w-3 h-3" />
      </Button>
      <Button variant="ghost" size="icon" className={iconButtonStyle}>
        <Gauge className="w-3 h-3" />
      </Button>
      <Button variant="ghost" size="icon" className={iconButtonStyle}>
        <MoreVertical className="w-3 h-3" />
      </Button>

      <Separator className="w-5 bg-gray-800" />

      <Button variant="ghost" size="icon" className={iconButtonStyle}>
        <Grid className="w-3 h-3" />
      </Button>

      <div className="mt-auto flex flex-col gap-4">
        <Button variant="ghost" size="icon" className={iconButtonStyle}>
          <FileImage className="w-3 h-3" />
        </Button>
        <Button variant="ghost" size="icon" className={iconButtonStyle}>
          <Menu className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;
