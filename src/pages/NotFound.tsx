import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Panel, PrimaryButton, GhostButton } from "@/components/common/Ui";
import { Compass } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404: route not found:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <Panel className="w-full p-10">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-[#8b5cf6] to-[#14f1d9]">
          <Compass className="h-6 w-6 text-white" />
        </div>
        <h1 className="num mt-6 font-display text-5xl font-bold text-white">404</h1>
        <p className="mt-2 text-lg text-slate-300">That page is not part of the simulator</p>
        <p className="num mt-1 text-xs text-slate-600">{location.pathname}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link to="/"><PrimaryButton>Back to home</PrimaryButton></Link>
          <Link to="/casino"><GhostButton>Open the lobby</GhostButton></Link>
          <Link to="/support"><GhostButton>Support centre</GhostButton></Link>
        </div>
      </Panel>
    </div>
  );
};

export default NotFound;
