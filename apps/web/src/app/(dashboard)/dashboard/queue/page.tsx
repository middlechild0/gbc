import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@visyx/ui/card";

export default function QueuePage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Patient Queue</h1>
        <p className="text-muted-foreground">
          Manage the flow of patients across the clinic today.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {/* Registration -> Doctor */}
        <Card>
          <CardHeader>
            <CardTitle>Waiting for Doctor</CardTitle>
            <CardDescription>Patients waiting for full consultation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="rounded-lg border bg-card p-4 text-card-foreground shadow-sm">
                <p className="font-semibold">John Doe</p>
                <p className="text-sm text-muted-foreground">Arrived 10 mins ago</p>
                <div className="mt-2 flex gap-2">
                  <button className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded">Call In</button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Doctor -> Optical OR Registration -> Optical */}
        <Card>
          <CardHeader>
            <CardTitle>Optical / Fitting</CardTitle>
            <CardDescription>Picking frames & lenses or fittings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="rounded-lg border bg-card p-4 text-card-foreground shadow-sm">
                <p className="font-semibold">Jane Smith</p>
                <p className="text-sm text-muted-foreground">Type: Frame Selection</p>
                <div className="mt-2 flex gap-2">
                  <button className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded">Serve</button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Optical/Doctor -> Cashier */}
        <Card>
          <CardHeader>
            <CardTitle>Ready for Billing</CardTitle>
            <CardDescription>Awaiting payment confirmation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="rounded-lg border bg-card p-4 text-card-foreground shadow-sm opacity-50">
                <p className="text-sm text-muted-foreground italic">No patients waiting</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
