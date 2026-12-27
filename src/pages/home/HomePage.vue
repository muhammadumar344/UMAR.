<script setup lang="ts">
import { HeroSection } from '@widgets/hero'
import { TrustBar } from '@widgets/trust-bar'
import { TechMarquee } from '@widgets/marquee'
import { AboutSection } from '@widgets/about-section'
import { SkillsSection } from '@widgets/skills-section'
import { ProjectShowcase } from '@widgets/project-showcase'
import { VideoShowcase } from '@widgets/video-showcase'
import { CertificateShowcase } from '@widgets/certificate-showcase'
import { ServicesSection } from '@widgets/services-section'
import { PricingSection } from '@widgets/pricing-section'
import { ContactSection } from '@widgets/contact-section'
</script>

<template>
  <!-- Single root element so the page transition has something to animate. -->
  <div>
    <HeroSection />
    <TrustBar />
    <TechMarquee />
    <ProjectShowcase />
    <VideoShowcase />
    <AboutSection />
    <SkillsSection />
    <CertificateShowcase />
    <ServicesSection />
    <PricingSection />
    <ContactSection />
  </div>
</template>
