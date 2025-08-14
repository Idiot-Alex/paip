import { Menu } from "lucide-react";

interface NavbarProps {
  // 可以根据需要添加 props
}

function Navbar({}: NavbarProps) {
  return (
    <div className="navbar bg-base-200 shadow-sm lg:hidden">
      <div className="flex-none">
        <label htmlFor="drawer-toggle" className="btn btn-square btn-ghost">
          <Menu className="w-6 h-6" />
        </label>
      </div>
      <div className="flex-1">
        <a className="btn btn-ghost text-xl">Papi</a>
      </div>
    </div>
  );
}

export default Navbar;
