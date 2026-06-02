"use client";

import { useState } from "react";
import { AppsTab } from "./AppsTab";
import { ExperienceTab } from "./ExperienceTab";
import { SecurityFeaturesTab } from "./SecurityFeaturesTab";
import { M2MTestTab } from "./M2MTestTab";
import { SessionsTab } from "./SessionsTab";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

/**
 * Manage admin panel — operator-facing console.
 *
 * Tabbed UI mirrors the PRD's "Demo Tooling & Operational
 * Efficiency" section: Apps config, Experience controls
 * (vertical/use-case/SIW), Security features, M2M test,
 * Active sessions. All edits flow through TenantProvider so
 * UI updates reflect across every route immediately.
 */
export function ManageShell() {
  const [tab, setTab] = useState("experience");

  return (
    <main className="max-w-[1400px] mx-auto px-6 py-10">
      <div className="mb-8">
        <Badge className="mb-3">Manage console</Badge>
        <h1
          className="text-3xl md:text-4xl font-medium tracking-tight"
          style={{ letterSpacing: "-0.02em" }}
        >
          Reconfigure the demo at the speed of conversation.
        </h1>
        <p
          className="mt-2 max-w-2xl"
          style={{ color: "var(--vertical-muted)" }}
        >
          Swap brands, rewire app slots, flip security capabilities — every
          change propagates to the running suite without a redeploy.
        </p>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <TabsList className="mb-6 flex-wrap">
          <TabsTrigger value="apps">Apps</TabsTrigger>
          <TabsTrigger value="experience">Experience</TabsTrigger>
          <TabsTrigger value="security">Security features</TabsTrigger>
          <TabsTrigger value="m2m">M2M test</TabsTrigger>
          <TabsTrigger value="sessions">Active sessions</TabsTrigger>
        </TabsList>
        <TabsContent value="apps">
          <AppsTab />
        </TabsContent>
        <TabsContent value="experience">
          <ExperienceTab />
        </TabsContent>
        <TabsContent value="security">
          <SecurityFeaturesTab />
        </TabsContent>
        <TabsContent value="m2m">
          <M2MTestTab />
        </TabsContent>
        <TabsContent value="sessions">
          <SessionsTab />
        </TabsContent>
      </Tabs>
    </main>
  );
}
