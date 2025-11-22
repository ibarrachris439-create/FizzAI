import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { SEOHead } from "@/components/seo-head";

export default function Terms() {
  return (
    <>
      <SEOHead
        title="Terms of Service | Fizz AI"
        description="Review Fizz AI's Terms of Service to understand the rules, guidelines, and legal agreements for using our AI chat application."
        url="https://fizzai.net/terms"
      />
      <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto py-8 px-4">
        <Link href="/">
          <Button variant="ghost" className="mb-6" data-testid="button-back">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>

        <div className="space-y-6">
          <div>
            <h1 className="text-4xl tracking-tight mb-2">Terms of Service</h1>
            <p className="text-muted-foreground">Last updated: November 19, 2025</p>
          </div>

          <Card data-testid="card-acceptance">
            <CardHeader>
              <CardTitle>Acceptance of Terms</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                By accessing or using Fizz, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our service.
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-service-description">
            <CardHeader>
              <CardTitle>Service Description</CardTitle>
              <CardDescription>What Fizz provides</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                Fizz is an AI-powered chat application that provides intelligent conversational assistance. We offer various subscription tiers with different features and capabilities.
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-user-responsibilities">
            <CardHeader>
              <CardTitle>User Responsibilities</CardTitle>
              <CardDescription>Your obligations when using Fizz</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                <p className="text-muted-foreground">Provide accurate and complete account information</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                <p className="text-muted-foreground">Maintain the security of your account credentials</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                <p className="text-muted-foreground">Use the service in compliance with all applicable laws</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                <p className="text-muted-foreground">Not use the service for any illegal or unauthorized purpose</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                <p className="text-muted-foreground">Not attempt to gain unauthorized access to our systems</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-prohibited-uses">
            <CardHeader>
              <CardTitle>Prohibited Uses</CardTitle>
              <CardDescription>Activities that are not allowed</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-muted-foreground leading-relaxed mb-2">
                You may not use Fizz to:
              </p>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-destructive mt-2"></div>
                <p className="text-muted-foreground">Generate harmful, abusive, or illegal content</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-destructive mt-2"></div>
                <p className="text-muted-foreground">Impersonate others or misrepresent your affiliation</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-destructive mt-2"></div>
                <p className="text-muted-foreground">Interfere with or disrupt the service or servers</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-destructive mt-2"></div>
                <p className="text-muted-foreground">Scrape, data mine, or harvest user information</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-destructive mt-2"></div>
                <p className="text-muted-foreground">Reverse engineer or attempt to extract source code</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-subscriptions">
            <CardHeader>
              <CardTitle>Subscriptions and Payments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground leading-relaxed">
                Some features require a paid subscription. Subscription fees are charged in advance on a monthly basis and are non-refundable except as required by law.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                You may cancel your subscription at any time. Cancellation will take effect at the end of your current billing period.
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-intellectual-property">
            <CardHeader>
              <CardTitle>Intellectual Property</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground leading-relaxed">
                The service and its original content, features, and functionality are owned by Fizz and are protected by international copyright, trademark, and other intellectual property laws.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                You retain ownership of the content you input into Fizz. By using our service, you grant us a license to process and store your content to provide the service.
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-limitation-liability">
            <CardHeader>
              <CardTitle>Limitation of Liability</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                Fizz is provided "as is" without warranties of any kind. We shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of or inability to use the service.
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-termination">
            <CardHeader>
              <CardTitle>Termination</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                We reserve the right to terminate or suspend your account and access to the service at our sole discretion, without notice, for conduct that we believe violates these Terms of Service or is harmful to other users, us, or third parties.
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-changes-terms">
            <CardHeader>
              <CardTitle>Changes to Terms</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                We may update these Terms of Service from time to time. We will notify you of any changes by posting the new Terms of Service on this page and updating the "Last updated" date.
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-contact-terms">
            <CardHeader>
              <CardTitle>Contact Us</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                If you have any questions about these Terms of Service, please contact us at{" "}
                <Link href="/contact">
                  <span className="text-primary hover:underline">our contact page</span>
                </Link>
                .
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
    </>
  );
}
