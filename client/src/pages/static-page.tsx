import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Page } from "@shared/schema";
import { FileText, HelpCircle, Mail, type LucideIcon } from "lucide-react";

interface StaticPageProps {
  slug: string;
}

const pageConfig: Record<string, { title: string; icon: LucideIcon }> = {
  terms: { title: "Terms & Conditions", icon: FileText },
  faq: { title: "Frequently Asked Questions", icon: HelpCircle },
  contact: { title: "Contact Us", icon: Mail },
};

export default function StaticPage({ slug }: StaticPageProps) {
  const { data: page, isLoading, error } = useQuery<Page>({
    queryKey: ["/api/pages", slug],
  });

  const config = pageConfig[slug] || { title: slug, icon: FileText };
  const Icon = config.icon;

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl p-4">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl p-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icon className="h-5 w-5" />
            {page?.title || config.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error || !page?.content ? (
            <p className="text-muted-foreground" data-testid={`text-${slug}-empty`}>
              This page has no content yet.
            </p>
          ) : (
            <div
              className="prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: page.content }}
              data-testid={`text-${slug}-content`}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
