import { ButtonLink, Card, CardMeta, CardTitle } from "@techbridge/ui";

export function NotFoundPage() {
  return (
    <Card>
      <CardTitle>That screen does not exist yet</CardTitle>
      <CardMeta>
        Pages are added phase by phase. The dashboard is the safest place to start.
      </CardMeta>
      <div className="tb-row tb-mt-2">
        <ButtonLink href="/student/dashboard">Back to the dashboard</ButtonLink>
      </div>
    </Card>
  );
}
