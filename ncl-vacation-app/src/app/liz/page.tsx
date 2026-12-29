import { PersonPage } from "@/components/PersonPage";
import { CardViewProvider } from "@/components/ViewToggle";

export default function LizPage() {
  return (
    <CardViewProvider>
      <PersonPage person="Liz" />
    </CardViewProvider>
  );
}
