import React, { useState } from 'react';
import DashboardLayout from './DashboardLayout';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Plus, Search, MoreVertical, Eye, Edit, Copy, RotateCw, Trash2, Key } from 'lucide-react';
import { toast } from 'sonner';
import CreateSecretModal from './CreateSecretModal';

interface DashboardProps {
  onNavigate: (page: 'dashboard' | 'secret-detail' | 'teams' | 'audit-logs' | 'settings', secretId?: string) => void;
  onLogout: () => void;
}

interface Secret {
  id: string;
  name: string;
  type: 'API Key' | 'Password' | 'Token';
  lastRotated: string;
  expiresIn: string;
  status: 'active' | 'expiring-soon' | 'expired';
}

const mockSecrets: Secret[] = [
  {
    id: '1',
    name: 'GitHub API Key',
    type: 'API Key',
    lastRotated: '2 days ago',
    expiresIn: '88 days',
    status: 'active',
  },
  {
    id: '2',
    name: 'Stripe Secret Key',
    type: 'API Key',
    lastRotated: '1 week ago',
    expiresIn: '23 days',
    status: 'expiring-soon',
  },
  {
    id: '3',
    name: 'Database Password',
    type: 'Password',
    lastRotated: '3 days ago',
    expiresIn: '87 days',
    status: 'active',
  },
  {
    id: '4',
    name: 'AWS Access Token',
    type: 'Token',
    lastRotated: '5 hours ago',
    expiresIn: '89 days',
    status: 'active',
  },
  {
    id: '5',
    name: 'SendGrid API Key',
    type: 'API Key',
    lastRotated: '95 days ago',
    expiresIn: 'Expired',
    status: 'expired',
  },
];

export default function Dashboard({ onNavigate, onLogout }: DashboardProps) {
  const [secrets, setSecrets] = useState<Secret[]>(mockSecrets);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const handleCopy = (secretName: string) => {
    toast.success(`${secretName} copied to clipboard!`);
  };

  const handleDelete = (secretId: string, secretName: string) => {
    setSecrets(secrets.filter(s => s.id !== secretId));
    toast.success(`${secretName} has been deleted`);
  };

  const handleRotate = (secretName: string) => {
    toast.success(`${secretName} has been rotated`);
  };

  const handleCreateSecret = (data: any) => {
    const newSecret: Secret = {
      id: String(secrets.length + 1),
      name: data.name,
      type: data.type,
      lastRotated: 'Just now',
      expiresIn: data.autoRotate ? `${data.autoRotate} days` : 'Never',
      status: 'active',
    };
    setSecrets([newSecret, ...secrets]);
    setIsCreateModalOpen(false);
    toast.success('Secret created successfully!');
  };

  const filteredSecrets = secrets.filter(secret => {
    const matchesSearch = secret.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || secret.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || secret.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const getStatusBadge = (status: Secret['status']) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-accent text-accent-foreground">Active</Badge>;
      case 'expiring-soon':
        return <Badge className="bg-yellow-500 text-white">Expiring Soon</Badge>;
      case 'expired':
        return <Badge className="bg-destructive text-destructive-foreground">Expired</Badge>;
    }
  };

  const getTypeBadge = (type: Secret['type']) => {
    return <Badge variant="secondary">{type}</Badge>;
  };

  return (
    <DashboardLayout 
      currentPage="dashboard" 
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      {/* Top Bar */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-6 py-4 gap-4">
          <div className="flex items-center gap-4 flex-1">
            <h2 className="text-xl font-semibold">Secrets</h2>
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search secrets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-input-background"
              />
            </div>
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)} className="w-full sm:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            New Secret
          </Button>
        </div>
        
        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 px-4 sm:px-6 pb-4">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="API Key">API Key</SelectItem>
              <SelectItem value="Password">Password</SelectItem>
              <SelectItem value="Token">Token</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="expiring-soon">Expiring Soon</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Secrets Table */}
      <div className="p-6">
        {filteredSecrets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Key className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">
              {searchQuery || typeFilter !== 'all' || statusFilter !== 'all' 
                ? 'No secrets found' 
                : 'Create your first secret'}
            </h3>
            <p className="text-muted-foreground mb-4 max-w-md">
              {searchQuery || typeFilter !== 'all' || statusFilter !== 'all'
                ? 'Try adjusting your filters or search query'
                : 'Get started by creating a new secret to securely store your API keys, passwords, and tokens.'}
            </p>
            {!searchQuery && typeFilter === 'all' && statusFilter === 'all' && (
              <Button onClick={() => setIsCreateModalOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Secret
              </Button>
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Last Rotated</TableHead>
                  <TableHead>Expires In</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSecrets.map((secret) => (
                  <TableRow 
                    key={secret.id} 
                    className="group cursor-pointer hover:bg-muted/50"
                    onClick={() => onNavigate('secret-detail', secret.id)}
                  >
                    <TableCell className="font-medium">{secret.name}</TableCell>
                    <TableCell>{getTypeBadge(secret.type)}</TableCell>
                    <TableCell className="text-muted-foreground">{secret.lastRotated}</TableCell>
                    <TableCell className="text-muted-foreground">{secret.expiresIn}</TableCell>
                    <TableCell>{getStatusBadge(secret.status)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onNavigate('secret-detail', secret.id); }}>
                            <Eye className="mr-2 h-4 w-4" />
                            View
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); }}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleCopy(secret.name); }}>
                            <Copy className="mr-2 h-4 w-4" />
                            Copy
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleRotate(secret.name); }}>
                            <RotateCw className="mr-2 h-4 w-4" />
                            Rotate
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={(e) => { e.stopPropagation(); handleDelete(secret.id, secret.name); }}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <CreateSecretModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onCreateSecret={handleCreateSecret}
      />
    </DashboardLayout>
  );
}