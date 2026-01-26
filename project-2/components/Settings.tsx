import React, { useState } from 'react';
import DashboardLayout from './DashboardLayout';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  User,
  Shield,
  Bell,
  CreditCard,
  Plug,
  AlertTriangle,
  Key,
  Trash2,
  Plus,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';

interface SettingsProps {
  onNavigate: (page: 'dashboard' | 'secret-detail' | 'teams' | 'audit-logs' | 'settings') => void;
  onLogout: () => void;
}

interface ApiToken {
  id: string;
  name: string;
  created: string;
  lastUsed: string;
  token: string;
}

const mockApiTokens: ApiToken[] = [
  {
    id: '1',
    name: 'Production API',
    created: 'Jan 15, 2026',
    lastUsed: '2 hours ago',
    token: 'sk_live_***************',
  },
  {
    id: '2',
    name: 'CI/CD Pipeline',
    created: 'Jan 10, 2026',
    lastUsed: '1 day ago',
    token: 'sk_live_***************',
  },
];

export default function Settings({ onNavigate, onLogout }: SettingsProps) {
  const [activeSection, setActiveSection] = useState<string>('profile');
  const [apiTokens, setApiTokens] = useState<ApiToken[]>(mockApiTokens);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [slackNotifications, setSlackNotifications] = useState(false);

  const sections = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'integrations', label: 'Integrations', icon: Plug },
    { id: 'danger', label: 'Danger Zone', icon: AlertTriangle },
  ];

  const handleCreateApiToken = () => {
    const newToken: ApiToken = {
      id: String(apiTokens.length + 1),
      name: 'New API Token',
      created: 'Just now',
      lastUsed: 'Never',
      token: 'sk_live_' + Math.random().toString(36).substring(2, 15),
    };
    setApiTokens([...apiTokens, newToken]);
    toast.success('API token created successfully!');
  };

  const handleRevokeToken = (tokenId: string) => {
    setApiTokens(apiTokens.filter(t => t.id !== tokenId));
    toast.success('API token revoked');
  };

  return (
    <DashboardLayout currentPage="settings" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="flex flex-col md:flex-row h-full">
        {/* Sidebar */}
        <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-border bg-card/30 p-4">
          <h3 className="font-semibold mb-4 px-3 hidden md:block">Settings</h3>
          <nav className="flex md:flex-col overflow-x-auto md:overflow-x-visible space-x-1 md:space-x-0 md:space-y-1">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <Button
                  key={section.id}
                  variant={activeSection === section.id ? 'secondary' : 'ghost'}
                  className="whitespace-nowrap md:w-full justify-start shrink-0"
                  onClick={() => setActiveSection(section.id)}
                >
                  <Icon className="mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">{section.label}</span>
                </Button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          <div className="max-w-3xl p-4 sm:p-8 space-y-8">
            {/* Profile Section */}
            {activeSection === 'profile' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-semibold mb-2">Profile</h2>
                  <p className="text-muted-foreground">
                    Manage your personal information
                  </p>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      defaultValue="John Doe"
                      className="bg-input-background"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      defaultValue="john@acme.com"
                      className="bg-input-background"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      defaultValue="johndoe"
                      className="bg-input-background"
                    />
                  </div>

                  <Button>Save Changes</Button>
                </div>
              </div>
            )}

            {/* Security Section */}
            {activeSection === 'security' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-semibold mb-2">Security</h2>
                  <p className="text-muted-foreground">
                    Manage your security settings and API tokens
                  </p>
                </div>

                <Separator />

                {/* 2FA */}
                <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-card">
                  <div className="space-y-0.5">
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-sm text-muted-foreground">
                      Add an extra layer of security to your account
                    </p>
                  </div>
                  <Switch
                    checked={twoFactorEnabled}
                    onCheckedChange={setTwoFactorEnabled}
                  />
                </div>

                {/* Change Password */}
                <div className="space-y-4">
                  <h3 className="font-semibold">Change Password</h3>
                  <div className="space-y-2">
                    <Label htmlFor="current-password">Current Password</Label>
                    <Input
                      id="current-password"
                      type="password"
                      className="bg-input-background"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">New Password</Label>
                    <Input
                      id="new-password"
                      type="password"
                      className="bg-input-background"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm New Password</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      className="bg-input-background"
                    />
                  </div>
                  <Button>Update Password</Button>
                </div>

                {/* API Tokens */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">API Tokens</h3>
                      <p className="text-sm text-muted-foreground">
                        Manage your API access tokens
                      </p>
                    </div>
                    <Button onClick={handleCreateApiToken}>
                      <Plus className="mr-2 h-4 w-4" />
                      Create Token
                    </Button>
                  </div>

                  <div className="rounded-lg border border-border bg-card overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Token</TableHead>
                          <TableHead>Created</TableHead>
                          <TableHead>Last Used</TableHead>
                          <TableHead></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {apiTokens.map((token) => (
                          <TableRow key={token.id}>
                            <TableCell className="font-medium">{token.name}</TableCell>
                            <TableCell className="font-mono text-sm">{token.token}</TableCell>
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
            )}

            {/* Notifications Section */}
            {activeSection === 'notifications' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-semibold mb-2">Notifications</h2>
                  <p className="text-muted-foreground">
                    Configure how you receive notifications
                  </p>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-card">
                    <div className="space-y-0.5">
                      <Label>Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive notifications via email
                      </p>
                    </div>
                    <Switch
                      checked={emailNotifications}
                      onCheckedChange={setEmailNotifications}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-card">
                    <div className="space-y-0.5">
                      <Label>Slack Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Send alerts to your Slack workspace
                      </p>
                    </div>
                    <Switch
                      checked={slackNotifications}
                      onCheckedChange={setSlackNotifications}
                    />
                  </div>

                  <div className="space-y-3 pt-4">
                    <h3 className="font-semibold">Notification Events</h3>
                    <div className="space-y-2">
                      {[
                        'Secret accessed',
                        'Secret rotated',
                        'Secret expiring soon',
                        'Team member added',
                        'Suspicious activity detected',
                      ].map((event) => (
                        <div key={event} className="flex items-center justify-between p-3 rounded-lg border border-border bg-card/50">
                          <span className="text-sm">{event}</span>
                          <Switch defaultChecked />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Billing Section */}
            {activeSection === 'billing' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-semibold mb-2">Billing</h2>
                  <p className="text-muted-foreground">
                    Manage your subscription and payment methods
                  </p>
                </div>

                <Separator />

                <div className="rounded-lg border border-border bg-card p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-xl">Pro Plan</h3>
                        <Badge className="bg-primary/10 text-primary border-primary/20">
                          Current Plan
                        </Badge>
                      </div>
                      <p className="text-muted-foreground">$49/month</p>
                    </div>
                    <Button variant="outline">Change Plan</Button>
                  </div>

                  <Separator className="my-6" />

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Next billing date</div>
                      <div className="font-medium">February 15, 2026</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Amount</div>
                      <div className="font-medium">$49.00</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Payment Method</h3>
                  <div className="rounded-lg border border-border bg-card p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-8 rounded bg-primary/10 flex items-center justify-center">
                          <CreditCard className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <div className="font-medium">•••• •••• •••• 4242</div>
                          <div className="text-sm text-muted-foreground">Expires 12/2027</div>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">Update</Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Billing History</h3>
                  <div className="rounded-lg border border-border bg-card overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {[
                          { date: 'Jan 15, 2026', desc: 'Pro Plan - Monthly', amount: '$49.00' },
                          { date: 'Dec 15, 2025', desc: 'Pro Plan - Monthly', amount: '$49.00' },
                          { date: 'Nov 15, 2025', desc: 'Pro Plan - Monthly', amount: '$49.00' },
                        ].map((invoice, i) => (
                          <TableRow key={i}>
                            <TableCell>{invoice.date}</TableCell>
                            <TableCell>{invoice.desc}</TableCell>
                            <TableCell>{invoice.amount}</TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm">Download</Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </div>
            )}

            {/* Integrations Section */}
            {activeSection === 'integrations' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-semibold mb-2">Integrations</h2>
                  <p className="text-muted-foreground">
                    Connect SecureVault with your favorite tools
                  </p>
                </div>

                <Separator />

                <div className="space-y-3">
                  {[
                    {
                      name: 'GitHub',
                      description: 'Sync secrets with GitHub Actions',
                      connected: true,
                    },
                    {
                      name: 'GitLab',
                      description: 'Integrate with GitLab CI/CD',
                      connected: false,
                    },
                    {
                      name: 'Slack',
                      description: 'Get notifications in Slack',
                      connected: true,
                    },
                    {
                      name: 'Vercel',
                      description: 'Deploy with Vercel seamlessly',
                      connected: false,
                    },
                  ].map((integration) => (
                    <div
                      key={integration.name}
                      className="flex items-center justify-between p-4 rounded-lg border border-border bg-card"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Plug className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <div className="font-medium">{integration.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {integration.description}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {integration.connected ? (
                          <>
                            <Badge className="bg-accent/10 text-accent border-accent/20">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              Connected
                            </Badge>
                            <Button variant="ghost" size="sm">
                              Configure
                            </Button>
                          </>
                        ) : (
                          <Button variant="secondary" size="sm">
                            Connect
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Danger Zone Section */}
            {activeSection === 'danger' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-semibold mb-2">Danger Zone</h2>
                  <p className="text-muted-foreground">
                    Irreversible and destructive actions
                  </p>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-6">
                    <div className="flex items-start gap-3 mb-4">
                      <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
                      <div className="flex-1">
                        <h3 className="font-semibold text-destructive">Delete All Secrets</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Permanently delete all secrets. This action cannot be undone.
                        </p>
                      </div>
                    </div>
                    <Button variant="destructive">Delete All Secrets</Button>
                  </div>

                  <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-6">
                    <div className="flex items-start gap-3 mb-4">
                      <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
                      <div className="flex-1">
                        <h3 className="font-semibold text-destructive">Delete Account</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Permanently delete your account and all associated data. This action cannot be undone.
                        </p>
                      </div>
                    </div>
                    <Button variant="destructive">Delete Account</Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}