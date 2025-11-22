import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { SEOHead } from "@/components/seo-head";

export default function Privacy() {
  return (
    <>
      <SEOHead
        title="Privacy Policy | Fizz AI"
        description="Read Fizz AI's Privacy Policy to understand how we collect, use, and protect your personal information and chat data."
        url="https://fizzai.net/privacy"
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
            <h1 className="text-4xl tracking-tight mb-2">Privacy Policy</h1>
            <p className="text-muted-foreground">Last updated: November 19, 2025</p>
          </div>

          <Card data-testid="card-introduction">
            <CardHeader>
              <CardTitle>Introduction</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground leading-relaxed">
                At Fizz, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our AI chat application.
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-information-collection">
            <CardHeader>
              <CardTitle>Information We Collect</CardTitle>
              <CardDescription>What information we gather from our users</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="mb-2">Personal Information</h3>
                <p className="text-muted-foreground leading-relaxed">
                  We collect information you provide directly to us, including your name, email address, and profile information when you create an account.
                </p>
              </div>
              <div>
                <h3 className="mb-2">Usage Data</h3>
                <p className="text-muted-foreground leading-relaxed">
                  We automatically collect certain information about your device and how you interact with Fizz, including chat history, feature usage, and technical data such as IP address and browser type.
                </p>
              </div>
              <div>
                <h3 className="mb-2">Chat Content</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Your conversations with our AI are stored to provide the service and improve our AI models. We use industry-standard encryption to protect your chat data.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-information-use">
            <CardHeader>
              <CardTitle>How We Use Your Information</CardTitle>
              <CardDescription>The purposes for which we process your data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                <p className="text-muted-foreground">Provide, maintain, and improve our services</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                <p className="text-muted-foreground">Personalize your experience and respond to your requests</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                <p className="text-muted-foreground">Send you technical notices and support messages</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                <p className="text-muted-foreground">Monitor and analyze trends, usage, and activities</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                <p className="text-muted-foreground">Detect, prevent, and address technical issues and security threats</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-data-sharing">
            <CardHeader>
              <CardTitle>Data Sharing and Disclosure</CardTitle>
              <CardDescription>When and how we share your information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground leading-relaxed">
                We do not sell your personal information. We may share your information only in the following circumstances:
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                  <p className="text-muted-foreground">With service providers who assist in operating our platform</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                  <p className="text-muted-foreground">To comply with legal obligations or protect our rights</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                  <p className="text-muted-foreground">With your consent or at your direction</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-data-security">
            <CardHeader>
              <CardTitle>Data Security</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no internet transmission is completely secure, and we cannot guarantee absolute security.
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-your-rights">
            <CardHeader>
              <CardTitle>Your Rights and Choices</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                <p className="text-muted-foreground">Access and update your account information at any time</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                <p className="text-muted-foreground">Delete your account and associated data</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                <p className="text-muted-foreground">Opt-out of promotional communications</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2"></div>
                <p className="text-muted-foreground">Request a copy of your data</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-contact-privacy">
            <CardHeader>
              <CardTitle>Contact Us</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                If you have any questions about this Privacy Policy, please contact us at{" "}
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
