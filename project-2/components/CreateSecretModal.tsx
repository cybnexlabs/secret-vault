import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Checkbox } from './ui/checkbox';
import { Shuffle, Eye, EyeOff } from 'lucide-react';

interface CreateSecretModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateSecret: (data: any) => void;
}

export default function CreateSecretModal({ open, onOpenChange, onCreateSecret }: CreateSecretModalProps) {
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const [type, setType] = useState('API Key');
  const [team, setTeam] = useState('acme');
  const [autoRotate, setAutoRotate] = useState(false);
  const [rotationDays, setRotationDays] = useState('90');
  const [showValue, setShowValue] = useState(false);
  const [permissions, setPermissions] = useState({
    read: true,
    write: false,
    rotate: false,
  });

  const generateRandomValue = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let result = '';
    for (let i = 0; i < 32; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setValue(result);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateSecret({
      name,
      value,
      type,
      team,
      autoRotate: autoRotate ? rotationDays : null,
      permissions,
    });
    // Reset form
    setName('');
    setValue('');
    setType('API Key');
    setAutoRotate(false);
    setRotationDays('90');
    setPermissions({ read: true, write: false, rotate: false });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Secret</DialogTitle>
          <DialogDescription>
            Add a new secret to your vault. All values are encrypted at rest.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              placeholder="e.g., GitHub API Key"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="bg-input-background"
            />
          </div>

          {/* Value */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="value">Value *</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={generateRandomValue}
              >
                <Shuffle className="mr-2 h-4 w-4" />
                Generate Random
              </Button>
            </div>
            <div className="relative">
              <Textarea
                id="value"
                placeholder="Enter secret value..."
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
                className="font-mono bg-input-background pr-10"
                rows={3}
                type={showValue ? 'text' : 'password'}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-2 top-2"
                onClick={() => setShowValue(!showValue)}
              >
                {showValue ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {/* Type */}
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger id="type" className="bg-input-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="API Key">API Key</SelectItem>
                <SelectItem value="Password">Password</SelectItem>
                <SelectItem value="Token">Token</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Team */}
          <div className="space-y-2">
            <Label htmlFor="team">Team</Label>
            <Select value={team} onValueChange={setTeam}>
              <SelectTrigger id="team" className="bg-input-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="acme">Acme Inc.</SelectItem>
                <SelectItem value="personal">Personal</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Auto-rotate */}
          <div className="flex items-center justify-between space-x-2 p-4 rounded-lg border border-border bg-card/50">
            <div className="space-y-0.5">
              <Label htmlFor="auto-rotate">Auto-rotate</Label>
              <p className="text-sm text-muted-foreground">
                Automatically rotate this secret on a schedule
              </p>
            </div>
            <Switch
              id="auto-rotate"
              checked={autoRotate}
              onCheckedChange={setAutoRotate}
            />
          </div>

          {autoRotate && (
            <div className="space-y-2 pl-4">
              <Label htmlFor="rotation-days">Rotation Interval</Label>
              <Select value={rotationDays} onValueChange={setRotationDays}>
                <SelectTrigger id="rotation-days" className="bg-input-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">Every 30 days</SelectItem>
                  <SelectItem value="90">Every 90 days</SelectItem>
                  <SelectItem value="180">Every 180 days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Permissions */}
          <div className="space-y-3">
            <Label>Permissions</Label>
            <div className="space-y-2 pl-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="perm-read"
                  checked={permissions.read}
                  onCheckedChange={(checked) =>
                    setPermissions({ ...permissions, read: checked as boolean })
                  }
                />
                <label htmlFor="perm-read" className="text-sm cursor-pointer">
                  Read access
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="perm-write"
                  checked={permissions.write}
                  onCheckedChange={(checked) =>
                    setPermissions({ ...permissions, write: checked as boolean })
                  }
                />
                <label htmlFor="perm-write" className="text-sm cursor-pointer">
                  Write access
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="perm-rotate"
                  checked={permissions.rotate}
                  onCheckedChange={(checked) =>
                    setPermissions({ ...permissions, rotate: checked as boolean })
                  }
                />
                <label htmlFor="perm-rotate" className="text-sm cursor-pointer">
                  Rotate access
                </label>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Secret</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
