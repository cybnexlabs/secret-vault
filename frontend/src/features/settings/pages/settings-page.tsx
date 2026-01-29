import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { useUIStore } from "@/features/ui/stores/ui-store";
import { useMe } from "@/features/auth/hooks/use-auth";
import { useCurrentUser } from "@/features/users/hooks/use-users";
import { ProfileForm } from "@/features/users/components/profile-form";
import { PasswordChangeForm } from "@/features/users/components/password-change-form";
import { DeleteAccountDialog } from "@/features/users/components/delete-account-dialog";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  CreditCard,
  Monitor,
  Moon,
  Palette,
  Plug,
  Shield,
  Sun,
  User,
  XCircle,
} from "lucide-react";
import { useState } from "react";

export function SettingsPage() {
  const [activeSection, setActiveSection] = useState<string>("profile");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [slackNotifications, setSlackNotifications] = useState(false);
  const { theme, setTheme } = useUIStore();
  const { data: userData } = useMe();
  const { data: currentUser } = useCurrentUser();

  const sections = [
    { id: "profile", label: "Profile", icon: User },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "security", label: "Security", icon: Shield },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "billing", label: "Billing", icon: CreditCard },
    { id: "integrations", label: "Integrations", icon: Plug },
    { id: "danger", label: "Danger Zone", icon: AlertTriangle },
  ];

  return (
    <div className="flex flex-col gap-6 md:flex-row">
      {/* Sidebar */}
      <div className="border-border bg-card/30 -mx-4 w-full border-b p-4 sm:-mx-6 md:mx-0 md:w-64 md:border-r md:border-b-0 md:p-0">
        <h3 className="mb-4 hidden px-3 font-semibold md:block">Settings</h3>
        <nav className="flex space-x-1 overflow-x-auto pb-2 md:flex-col md:space-y-1 md:space-x-0 md:overflow-x-visible md:pb-0">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`flex shrink-0 items-center justify-start gap-3 rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors md:w-full ${
                  activeSection === section.id
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{section.label}</span>
              </button>
            );
          })}
        </nav>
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

            <div className="space-y-6">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={userData?.data?.email || ""}
                  disabled
                  className="bg-muted"
                />
                <p className="text-muted-foreground text-sm">
                  Your email address cannot be changed
                </p>
              </div>

              <div>
                <h3 className="mb-4 font-semibold">Profile Information</h3>
                <ProfileForm
                  initialData={{
                    username: currentUser?.username,
                    github_username: currentUser?.github_username,
                    avatar_url: currentUser?.avatar_url,
                  }}
                />
              </div>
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
              {/* Password Change */}
              <div className="border-border bg-card flex items-center justify-between rounded-lg border p-4">
                <div>
                  <div className="font-medium">Password</div>
                  <div className="text-muted-foreground text-sm">Change your account password</div>
                </div>
                <PasswordChangeForm />
              </div>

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
                </div>

                <div className="border-border bg-card rounded-lg border p-8 text-center">
                  <p className="text-muted-foreground">API tokens management coming soon</p>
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
              <DeleteAccountDialog />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
