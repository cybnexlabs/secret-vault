# React Hook Form Standards

This document establishes best practices and standards for using `react-hook-form` in the SecretVault frontend application.

## Overview

We use `react-hook-form` (v7.x) with `@hookform/resolvers` and `zod` for form state management and validation. This combination provides:

- **Minimal re-renders** - Isolated state subscriptions prevent unnecessary component updates
- **Type-safe validation** - Zod schemas provide runtime validation with TypeScript type inference
- **Declarative patterns** - Schema-first validation keeps business logic separate from UI
- **Performance optimized** - Uncontrolled components with Proxy-based state tracking

## Dependencies

```json
{
  "react-hook-form": "^7.71.1",
  "@hookform/resolvers": "^5.2.2",
  "zod": "^4.3.6"
}
```

## Core Principles

### 1. Schema-First Validation with Zod

Define schemas in the feature's `schemas/` directory. Use `z.infer<>` for automatic type inference - never manually duplicate types.

```typescript
// features/auth/schemas/auth.ts
import { z } from "zod";
import { emailSchema } from "@/lib/zod-helpers";

export const LoginFormSchema = z.object({
  email: emailSchema(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

// Type is automatically inferred - never define manually
export type LoginFormValues = z.infer<typeof LoginFormSchema>;
```

**Best Practices for Schemas:**
- Always provide specific, helpful error messages (not generic "Invalid" messages)
- Create reusable schemas for common patterns (emails, passwords, URLs)
- Use `.refine()` for cross-field validation (e.g., password confirmation)
- Use `.preprocess()` for input transformation (e.g., FileList to File)

### 2. Use the Form UI Components

Always use the form components from `@/components/ui/form` for consistent styling and accessibility:

| Component | Purpose |
|-----------|---------|
| `Form` | Provider wrapper (FormProvider) |
| `FormField` | Controller wrapper with context |
| `FormItem` | Container for form elements |
| `FormLabel` | Accessible label with error styling |
| `FormControl` | Slot for the actual input |
| `FormDescription` | Helper text below inputs |
| `FormMessage` | Automatic error message display |

### 3. Standard Form Structure

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
});

type FormValues = z.infer<typeof formSchema>;

export function MyForm() {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    // Data is fully validated and typed here
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Submit</Button>
      </form>
    </Form>
  );
}
```

## Validation Modes

Choose the appropriate validation mode based on UX requirements:

```tsx
const form = useForm<FormValues>({
  resolver: zodResolver(formSchema),
  mode: "onBlur", // Recommended default
  defaultValues: { ... },
});
```

| Mode | When Validates | Best For |
|------|----------------|----------|
| `onSubmit` | On form submit only | Simple forms, less intrusive |
| `onBlur` | When field loses focus | **Recommended default** - balanced UX |
| `onChange` | On every keystroke | Real-time feedback (use sparingly) |
| `onTouched` | On blur, then onChange | Progressive validation |
| `all` | Blur + change after first submit | Maximum feedback |

## Performance Optimization

### Isolate Re-renders with Hooks

Use specialized hooks to prevent unnecessary re-renders:

```tsx
// Watch specific fields - use useWatch for React Compiler compatibility
const autoRotate = useWatch({ control: form.control, name: "autoRotate" });

// Subscribe to form state at hook level
const { isDirty, isValid } = useFormState({ control: form.control });

// For controlled components in large forms
const { field, fieldState } = useController({
  name: "complexField",
  control: form.control,
});
```

### React Compiler Compatibility

Always use `useWatch` hook instead of `form.watch()` for watching field values. The `watch()` method returns a function that cannot be safely memoized by React Compiler:

```tsx
// Bad - causes React Compiler warnings
const value = form.watch("fieldName");

// Good - React Compiler compatible
const value = useWatch({ control: form.control, name: "fieldName" });
```

### Read formState Before Render

Access `formState` properties at the top of your component to enable Proxy optimization:

```tsx
// Good - enables optimization
const { formState: { isSubmitting, errors } } = form;

// Avoid - breaks optimization
const isSubmitting = form.formState.isSubmitting; // inside render
```

## Integration with React Query

Combine react-hook-form with TanStack Query mutations:

```tsx
const mutation = useCreateItem();

const onSubmit = (data: FormValues) => {
  mutation.mutate(data, {
    onSuccess: () => {
      form.reset();
      toast.success("Item created");
      onClose?.();
    },
    onError: (error) => {
      // Set server errors on specific fields when possible
      const apiError = error.response?.data;
      if (apiError?.field) {
        form.setError(apiError.field as keyof FormValues, {
          type: "server",
          message: apiError.message,
        });
      } else {
        toast.error(parseApiError(error));
      }
    },
  });
};

// Prefer mutation.isPending for loading state
<Button type="submit" disabled={mutation.isPending}>
  {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
  Save
</Button>
```

## Field Type Patterns

### Select Fields

```tsx
<FormField
  control={form.control}
  name="type"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Type</FormLabel>
      <Select onValueChange={field.onChange} value={field.value}>
        <FormControl>
          <SelectTrigger>
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
        </FormControl>
        <SelectContent>
          <SelectItem value="option1">Option 1</SelectItem>
          <SelectItem value="option2">Option 2</SelectItem>
        </SelectContent>
      </Select>
      <FormMessage />
    </FormItem>
  )}
/>
```

### Checkbox Fields

```tsx
<FormField
  control={form.control}
  name="acceptTerms"
  render={({ field }) => (
    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
      <FormControl>
        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
      </FormControl>
      <div className="space-y-1 leading-none">
        <FormLabel>Accept terms</FormLabel>
        <FormDescription>You agree to our Terms of Service</FormDescription>
      </div>
    </FormItem>
  )}
/>
```

### Switch Fields

```tsx
<FormField
  control={form.control}
  name="enabled"
  render={({ field }) => (
    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
      <div className="space-y-0.5">
        <FormLabel className="text-base">Enable Feature</FormLabel>
        <FormDescription>Toggle to enable this feature</FormDescription>
      </div>
      <FormControl>
        <Switch checked={field.value} onCheckedChange={field.onChange} />
      </FormControl>
    </FormItem>
  )}
/>
```

### Textarea Fields

```tsx
<FormField
  control={form.control}
  name="description"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Description</FormLabel>
      <FormControl>
        <Textarea placeholder="Enter description..." className="resize-none" {...field} />
      </FormControl>
      <FormDescription>Brief description (max 500 characters)</FormDescription>
      <FormMessage />
    </FormItem>
  )}
/>
```

## Advanced Patterns

### Conditional Fields

Use `useWatch` to conditionally render fields:

```tsx
const autoRotate = useWatch({ control: form.control, name: "autoRotate" });

return (
  <>
    <FormField
      control={form.control}
      name="autoRotate"
      render={({ field }) => (
        <FormItem className="flex items-center justify-between">
          <FormLabel>Auto-rotate</FormLabel>
          <FormControl>
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          </FormControl>
        </FormItem>
      )}
    />

    {autoRotate && (
      <FormField
        control={form.control}
        name="rotationDays"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Rotation Interval</FormLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              {/* ... */}
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    )}
  </>
);
```

### Dynamic Field Arrays

Use `useFieldArray` for repeating fields:

```tsx
const { fields, append, remove } = useFieldArray({
  control: form.control,
  name: "items",
});

return (
  <>
    {fields.map((field, index) => (
      <FormField
        key={field.id} // Always use field.id, not index
        control={form.control}
        name={`items.${index}.value`}
        render={({ field }) => (
          <FormItem>
            <FormControl>
              <Input {...field} />
            </FormControl>
            <Button type="button" onClick={() => remove(index)}>
              Remove
            </Button>
          </FormItem>
        )}
      />
    ))}
    <Button type="button" onClick={() => append({ value: "" })}>
      Add Item
    </Button>
  </>
);
```

### Form in Modal/Dialog

Reset form when modal closes:

```tsx
function CreateItemModal({ open, onOpenChange }: Props) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "" },
  });

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      form.reset();
    }
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            {/* form fields */}
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
```

### Cross-Field Validation

Use Zod's `.refine()` for validation that depends on multiple fields:

```tsx
const passwordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"], // Error appears on confirmPassword field
});
```

## Accessibility

Always ensure forms are accessible:

1. **Labels**: Use `FormLabel` which automatically sets `htmlFor`
2. **Errors**: `FormMessage` announces errors to screen readers via `aria-describedby`
3. **Invalid State**: `FormControl` sets `aria-invalid` when field has errors
4. **Required Fields**: Add `aria-required="true"` for required inputs

```tsx
<FormField
  control={form.control}
  name="email"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Email *</FormLabel>
      <FormControl>
        <Input {...field} aria-required="true" />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>
```

## File Organization

```
features/
  auth/
    schemas/
      auth.ts           # Zod schemas and inferred types
    pages/
      login-page.tsx    # Form component using react-hook-form
    hooks/
      use-auth.ts       # React Query mutations
```

## Reference Examples

See these files for complete implementation examples:

- **Login Form**: [login-page.tsx](frontend/src/features/auth/pages/login-page.tsx)
- **Create Team**: [teams-list-page.tsx](frontend/src/features/teams/pages/teams-list-page.tsx)
- **Create Secret**: [create-secret-modal.tsx](frontend/src/features/secrets/components/create-secret-modal.tsx)

## Migration Checklist

When migrating existing forms from `useState` to `react-hook-form`:

- [ ] Define a Zod schema with specific error messages
- [ ] Replace individual `useState` calls with `useForm`
- [ ] Set `defaultValues` for all fields (prevents uncontrolled warnings)
- [ ] Choose appropriate validation `mode` (recommend `onBlur`)
- [ ] Wrap form with `Form` provider
- [ ] Replace `<Label>` + `<Input>` with `FormField` components
- [ ] Update submit handler to use `form.handleSubmit`
- [ ] Add `form.reset()` on successful submission
- [ ] Handle server errors with `form.setError`
- [ ] Test accessibility with keyboard and screen reader

## Resources

- [React Hook Form Documentation](https://react-hook-form.com/docs)
- [Zod Documentation](https://zod.dev)
- [shadcn/ui Form Components](https://ui.shadcn.com/docs/forms/react-hook-form)
- [@hookform/resolvers](https://github.com/react-hook-form/resolvers)
