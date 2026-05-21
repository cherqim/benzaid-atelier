import Link from "next/link";

import { NewClientForm } from "@/app/(dashboard)/clients/new-client-form";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { Button } from "@/components/ui/button";

export default function NewClientPage() {
  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Création"
        title="Nouveau client"
        description="Premier formulaire connecté à Prisma. Si la base n'est pas encore configurée, le formulaire reste valide mais n'écrit rien et l'explique clairement."
        actions={<Link href="/clients"><Button variant="secondary">Retour liste clients</Button></Link>}
      />

      <Card className="p-6">
        <NewClientForm />
      </Card>
    </div>
  );
}
