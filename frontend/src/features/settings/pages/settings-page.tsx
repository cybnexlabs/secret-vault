import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useUIStore } from "@/features/ui/stores/ui-store";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  CreditCard,
  Monitor,
  Moon,
  Palette,
  Plug,
  Plus,
  Shield,
  Sun,
  Trash2,
  User,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface ApiToken {
  id: string;
  name: string;
  created: string;
  lastUsed: string;
  token: string;
}

const mockApiTokens: ApiToken[] = [
  {
    id: "1",
    name: "Production API",
    created: "Jan 15, 2026",
    lastUsed: "2 hours ago",
    token: "sk_live_***************",
  },
  {
    id: "2",
    name: "CI/CD Pipeline",
    created: "Jan 10, 2026",
    lastUsed: "1 day ago",
    token: "sk_live_***************",
  },
];

export function SettingsPage() {
  const [activeSection, setActiveSection] = useState<string>("profile");
  const [apiTokens, setApiTokens] = useState<ApiToken[]>(mockApiTokens);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [slackNotifications, setSlackNotifications] = useState(false);
  const { theme, setTheme } = useUIStore();

  const sections = [
    { id: "profile", label: "Profile", icon: User },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "security", label: "Security", icon: Shield },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "billing", label: "Billing", icon: CreditCard },
    { id: "integrations", label: "Integrations", icon: Plug },
    { id: "danger", label: "Danger Zone", icon: AlertTriangle },
  ];

  const handleCreateApiToken = () => {
    const newToken: ApiToken = {
      id: String(apiTokens.length + 1),
      name: "New API Token",
      created: "Just now",
      lastUsed: "Never",
      token: "sk_live_" + Math.random().toString(36).substring(2, 15),
    };
    setApiTokens([...apiTokens, newToken]);
    toast.success("API token created successfully!");
  };

  const handleRevokeToken = (tokenId: string) => {
    setApiTokens(apiTokens.filter((t) => t.id !== tokenId));
    toast.success("API token revoked");
  };

  return (
    <div className="flex gap-6">
      {/* Sidebar */}
      <div className="w-64 space-y-1">
        <h3 className="mb-4 px-3 font-semibold">Settings</h3>
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                activeSection === section.id
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {section.label}
            </button>
          );
        })}
      </div>

      {/* Main Content */}
      <div className="max-w-3xl flex-1 space-y-6">
        {/* Profile Section */}
        {activeSection === "profile" && (
          <div className="space-y-6">
            <div>
              <h2 className="mb-2 text-2xl font-semibold">Profile</h2>
              <p className="text-muted-foreground">Manage your account information</p>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" defaultValue="John Doe" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" defaultValue="john@acme.com" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input id="username" defaultValue="johndoe" />
              </div>
              <Button>Save Changes</Button>
            </div>
          </div>
        )}

        {/* Appearance Section */}
        {activeSection === "appearance" && (
          <div className="space-y-6">
            <div>
              <h2 className="mb-2 text-2xl font-semibold">Appearance</h2>
              <p className="text-muted-foreground">
                Customize the look and feel of the application
              </p>
            </div>

            <Separator />

            <div className="space-y-4">
              <div>
                <Label className="text-base">Theme</Label>
                <p className="text-muted-foreground mb-3 text-sm">
                  Select your preferred color scheme
                </p>
              </div>

              <RadioGroup
                value={theme}
                onValueChange={(value) => setTheme(value as "light" | "dark" | "system")}
                className="space-y-3"
              >
                <div className="border-border bg-card hover:bg-accent/50 flex items-center space-x-3 rounded-lg border p-4 transition-colors">
                  <RadioGroupItem value="light" id="light" />
                  <Label htmlFor="light" className="flex flex-1 cursor-pointer items-center">
                    <Sun className="mr-3 h-5 w-5" />
                    <div>
                      <div className="font-medium">Light</div>
                      <div className="text-muted-foreground text-sm">
                        Bright and clean interface
                      </div>
                    </div>
                  </Label>
                </div>

                <div className="border-border bg-card hover:bg-accent/50 flex items-center space-x-3 rounded-lg border p-4 transition-colors">
                  <RadioGroupItem value="dark" id="dark" />
                  <Label htmlFor="dark" className="flex flex-1 cursor-pointer items-center">
                    <Moon className="mr-3 h-5 w-5" />
                    <div>
                      <div className="font-medium">Dark</div>
                      <div className="text-muted-foreground text-sm">
                        Easy on the eyes in low light
                      </div>
                    </div>
                  </Label>
                </div>

                <div className="border-border bg-card hover:bg-accent/50 flex items-center space-x-3 rounded-lg border p-4 transition-colors">
                  <RadioGroupItem value="system" id="system" />
                  <Label htmlFor="system" className="flex flex-1 cursor-pointer items-center">
                    <Monitor className="mr-3 h-5 w-5" />
                    <div>
                      <div className="font-medium">System</div>
                      <div className="text-muted-foreground text-sm">
                        Matches your device settings
                      </div>
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        )}

        {/* Security Section */}
        {activeSection === "security" && (
          <div className="space-y-6">
            <div>
              <h2 className="mb-2 text-2xl font-semibold">Security</h2>
              <p className="text-muted-foreground">Manage your security settings and API tokens</p>
            </div>

            <Separator />

            <div className="space-y-6">
              {/* 2FA Toggle */}
              <div className="border-border bg-card flex items-center justify-between rounded-lg border p-4">
                <div>
                  <div className="font-medium">Two-Factor Authentication</div>
                  <div className="text-muted-foreground text-sm">
                    Add an extra layer of security to your account
                  </div>
                </div>
                <Switch checked={twoFactorEnabled} onCheckedChange={setTwoFactorEnabled} />
              </div>

              {/* API Tokens */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">API Tokens</h3>
                    <p className="text-muted-foreground text-sm">Manage your API access tokens</p>
                  </div>
                  <Button onClick={handleCreateApiToken}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Token
                  </Button>
                </div>

                <div className="border-border bg-card overflow-hidden rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Token</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Last Used</TableHead>
                        <TableHead className="w-[80px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {apiTokens.map((token) => (
                        <TableRow key={token.id}>
                          <TableCell className="font-medium">{token.name}</TableCell>
                          <TableCell className="font-mono text-xs">{token.token}</TableCell>
                          <TableCell className="text-muted-foreground">{token.created}</TableCell>
                          <TableCell className="text-muted-foreground">{token.lastUsed}</TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRevokeToken(token.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Notifications Section */}
        {activeSection === "notifications" && (
          <div className="space-y-6">
            <div>
              <h2 className="mb-2 text-2xl font-semibold">Notifications</h2>
              <p className="text-muted-foreground">Configure how you receive notifications</p>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="border-border bg-card flex items-center justify-between rounded-lg border p-4">
                <div>
                  <div className="font-medium">Email Notifications</div>
                  <div className="text-muted-foreground text-sm">Receive updates via email</div>
                </div>
                <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
              </div>

              <div className="border-border bg-card flex items-center justify-between rounded-lg border p-4">
                <div>
                  <div className="font-medium">Slack Notifications</div>
                  <div className="text-muted-foreground text-sm">Get notified in Slack</div>
                </div>
                <Switch checked={slackNotifications} onCheckedChange={setSlackNotifications} />
              </div>
            </div>
          </div>
        )}

        {/* Billing Section */}
        {activeSection === "billing" && (
          <div className="space-y-6">
            <div>
              <h2 className="mb-2 text-2xl font-semibold">Billing</h2>
              <p className="text-muted-foreground">
                Manage your subscription and billing information
              </p>
            </div>

            <Separator />

            <div className="border-border bg-card rounded-lg border p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="text-xl font-semibold">Pro Plan</div>
                  <div className="text-muted-foreground">
                    $49/month • Next billing: Feb 15, 2026
                  </div>
                </div>
                <Button variant="outline">Upgrade to Enterprise</Button>
              </div>
              <Button variant="ghost">Manage Billing</Button>
            </div>
          </div>
        )}

        {/* Integrations Section */}
        {activeSection === "integrations" && (
          <div className="space-y-6">
            <div>
              <h2 className="mb-2 text-2xl font-semibold">Integrations</h2>
              <p className="text-muted-foreground">Connect external services to your workspace</p>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="border-border bg-card flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="text-accent h-5 w-5" />
                  <div>
                    <div className="font-medium">GitHub</div>
                    <div className="text-muted-foreground text-sm">Connected</div>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  Configure
                </Button>
              </div>

              <div className="border-border bg-card flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center gap-3">
                  <XCircle className="text-muted-foreground h-5 w-5" />
                  <div>
                    <div className="font-medium">Slack</div>
                    <div className="text-muted-foreground text-sm">Not connected</div>
                  </div>
                </div>
                <Button size="sm">Connect</Button>
              </div>
            </div>
          </div>
        )}

        {/* Danger Zone */}
        {activeSection === "danger" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-destructive mb-2 text-2xl font-semibold">Danger Zone</h2>
              <p className="text-muted-foreground">Irreversible actions for your account</p>
            </div>

            <Separator />

            <div className="border-destructive/50 bg-destructive/5 space-y-4 rounded-lg border p-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="text-destructive mt-0.5 h-5 w-5" />
                <div className="flex-1">
                  <h3 className="text-destructive font-semibold">Delete Account</h3>
                  <p className="text-muted-foreground mt-1 text-sm">
                    Once you delete your account, there is no going back. Please be certain.
                  </p>
                </div>
              </div>
              <Button variant="destructive" className="mt-4">
                Delete My Account
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
