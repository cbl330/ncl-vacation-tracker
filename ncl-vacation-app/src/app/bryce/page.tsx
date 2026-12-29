import { PersonPage } from "@/components/PersonPage";
import { CardViewProvider } from "@/components/ViewToggle";

export default function BrycePage() {
  return (
    <CardViewProvider>
      <PersonPage person="Bryce" />
    </CardViewProvider>
  );
}
