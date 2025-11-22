import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { insertCustomPersonaSchema, type InsertCustomPersona, type CustomPersona } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface PersonaCreatorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  persona?: CustomPersona;
  onSuccess?: () => void;
}

export function PersonaCreator({ open, onOpenChange, persona, onSuccess }: PersonaCreatorProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditing = !!persona;

  const form = useForm<InsertCustomPersona>({
    resolver: zodResolver(insertCustomPersonaSchema),
    defaultValues: {
      name: persona?.name || "",
      icon: persona?.icon || "○",
      description: persona?.description || "",
      systemPrompt: persona?.systemPrompt || "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertCustomPersona) => {
      return await apiRequest("POST", "/api/personas", data) as CustomPersona;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/personas"] });
      toast({
        title: "Persona created",
        description: "Your custom persona has been created successfully.",
      });
      form.reset();
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create persona",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: InsertCustomPersona) => {
      return await apiRequest("PATCH", `/api/personas/${persona!.id}`, data) as CustomPersona;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/personas"] });
      toast({
        title: "Persona updated",
        description: "Your custom persona has been updated successfully.",
      });
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update persona",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertCustomPersona) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]" data-testid="dialog-persona-creator">
        <DialogHeader>
          <DialogTitle data-testid="text-dialog-title">
            {isEditing ? "Edit Custom Persona" : "Create Custom Persona"}
          </DialogTitle>
          <DialogDescription data-testid="text-dialog-description">
            {isEditing 
              ? "Update your custom AI persona's details and system prompt."
              : "Create a custom AI persona with specialized knowledge and behavior."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Marketing Expert"
                      {...field}
                      data-testid="input-persona-name"
                    />
                  </FormControl>
                  <FormDescription>
                    A short, memorable name for your persona
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="icon"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Icon</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="○"
                      maxLength={2}
                      {...field}
                      data-testid="input-persona-icon"
                    />
                  </FormControl>
                  <FormDescription>
                    A single emoji or symbol to represent your persona
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe what this persona specializes in..."
                      rows={2}
                      {...field}
                      data-testid="textarea-persona-description"
                    />
                  </FormControl>
                  <FormDescription>
                    A brief description of the persona's expertise
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="systemPrompt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Personality & Instructions</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Example:&#10;You are a friendly marketing expert who specializes in social media strategy. You:&#10;- Provide actionable, data-driven advice&#10;- Use examples from successful campaigns&#10;- Keep responses concise and practical&#10;- Stay current with latest trends&#10;&#10;Write in a casual, enthusiastic tone and always include specific metrics or examples."
                      rows={8}
                      {...field}
                      data-testid="textarea-persona-system-prompt"
                    />
                  </FormControl>
                  <FormDescription>
                    Define your AI's personality, expertise, and communication style. Be specific about:
                    <ul className="list-disc ml-5 mt-1 space-y-0.5">
                      <li>What they specialize in and their background</li>
                      <li>How they should respond (tone, length, format)</li>
                      <li>What makes them unique or different</li>
                    </ul>
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending} data-testid="button-submit">
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditing ? "Update" : "Create"} Persona
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
