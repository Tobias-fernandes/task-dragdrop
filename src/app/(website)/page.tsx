import Link from "next/link";
import { Button } from "@/components/ui/button";

const Home: React.FC = () => {
  const handleGoodMorning = () => {
    const hours = new Date().getHours();
    if (hours < 12) return "Good morning";
    if (hours >= 12 && hours < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <h1 className="font-extrabold text-3xl md:text-7xl">
        {handleGoodMorning()}!
      </h1>
      <Button size={"lg"} className="text-lg md:text-1xl" asChild>
        <Link href="/dragdrop">Access your tasks (without socket)</Link>
      </Button>
      <Button size={"lg"} className="text-lg md:text-1xl" asChild>
        <Link href="/dnd">Access your tasks (with socket)</Link>
      </Button>
    </div>
  );
};

export default Home;
