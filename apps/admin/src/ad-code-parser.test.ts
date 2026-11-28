import { test, describe } from 'node:test';
import assert from 'node:assert';
import {
  parseAdCodeSnippet,
  AD_PLACEMENT_OPTIONS,
  AD_FORMAT_OPTIONS,
} from './lib/ad-code-parser';

describe('Enterprise Ad Code Parser & Auto-Detector', () => {
  test('accurately detects Google AdSense Leaderboard (728×90)', () => {
    const code = `
      <!-- Top Header Leaderboard Banner -->
      <ins class="adsbygoogle"
           style="display:inline-block;width:728px;height:90px"
           data-ad-client="ca-pub-7489201948271049"
           data-ad-slot="1092837461"></ins>
      <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
    `;

    const result = parseAdCodeSnippet(code);
    assert.strictEqual(result.detected, true);
    assert.strictEqual(result.provider, 'adsense');
    assert.strictEqual(result.slotId, '1092837461');
    assert.strictEqual(result.publisherId, 'ca-pub-7489201948271049');
    assert.strictEqual(result.format, 'fixed_728x90');
    assert.strictEqual(result.placement, 'header_leaderboard');
    assert.strictEqual(result.deviceTargeting, 'desktop_only');
    assert.strictEqual(result.suggestedName, 'Top Header Leaderboard Banner');
  });

  test('accurately detects Google AdSense In-Article Responsive Fluid unit', () => {
    const code = `
      <ins class="adsbygoogle"
           style="display:block; text-align:center;"
           data-ad-layout="in-article"
           data-ad-format="fluid"
           data-ad-client="ca-pub-7489201948271049"
           data-ad-slot="4920194820"></ins>
      <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
    `;

    const result = parseAdCodeSnippet(code);
    assert.strictEqual(result.detected, true);
    assert.strictEqual(result.provider, 'adsense');
    assert.strictEqual(result.slotId, '4920194820');
    assert.strictEqual(result.placement, 'in_article');
    assert.strictEqual(result.isResponsive, true);
  });

  test('accurately detects Google AdSense Sidebar Sticky Half-Page (300×600)', () => {
    const code = `
      <ins class="adsbygoogle"
           style="display:inline-block;width:300px;height:600px"
           data-ad-client="ca-pub-7489201948271049"
           data-ad-slot="6192840192"></ins>
    `;

    const result = parseAdCodeSnippet(code);
    assert.strictEqual(result.detected, true);
    assert.strictEqual(result.slotId, '6192840192');
    assert.strictEqual(result.format, 'fixed_300x600');
    assert.strictEqual(result.placement, 'sidebar_sticky');
    assert.strictEqual(result.deviceTargeting, 'desktop_only');
  });

  test('accurately detects Google AdSense Mobile Sticky Bottom Anchor (320×50)', () => {
    const code = `
      <ins class="adsbygoogle"
           style="display:inline-block;width:320px;height:50px"
           data-ad-client="ca-pub-7489201948271049"
           data-ad-slot="3829104928"></ins>
    `;

    const result = parseAdCodeSnippet(code);
    assert.strictEqual(result.detected, true);
    assert.strictEqual(result.slotId, '3829104928');
    assert.strictEqual(result.format, 'fixed_320x50');
    assert.strictEqual(result.placement, 'mobile_sticky_footer');
    assert.strictEqual(result.deviceTargeting, 'mobile_only');
  });

  test('accurately detects Google Ad Manager (GAM) tag', () => {
    const code = `
      <div id='div-gpt-ad-8492019-0' style='min-width: 300px; min-height: 250px;'>
        <script>
          googletag.cmd.push(function() { googletag.display('div-gpt-ad-8492019-0'); });
        </script>
      </div>
    `;

    const result = parseAdCodeSnippet(code);
    assert.strictEqual(result.detected, true);
    assert.strictEqual(result.provider, 'gam');
    assert.strictEqual(result.slotId, '8492019-0');
  });

  test('accurately detects Direct Brand Sponsor banner with link and image', () => {
    const code = `
      <a href="https://cloudscale.net?campaign=q4" target="_blank">
        <img src="/ads/cloudscale-banner.png" alt="CloudScale Cloud Hosting" />
      </a>
    `;

    const result = parseAdCodeSnippet(code);
    assert.strictEqual(result.detected, true);
    assert.strictEqual(result.provider, 'direct_sponsor');
    assert.strictEqual(result.targetUrl, 'https://cloudscale.net?campaign=q4');
    assert.strictEqual(result.imageUrl, '/ads/cloudscale-banner.png');
    assert.strictEqual(result.suggestedName, 'CloudScale Cloud Hosting');
  });

  test('provides complete enterprise ad placement and format options', () => {
    assert.ok(AD_PLACEMENT_OPTIONS.length >= 15, 'Must provide at least 15 comprehensive ad placements');
    assert.ok(AD_FORMAT_OPTIONS.length >= 10, 'Must provide at least 10 ad formats');

    const placementKeys = AD_PLACEMENT_OPTIONS.map((p) => p.key);
    assert.ok(placementKeys.includes('header_leaderboard'));
    assert.ok(placementKeys.includes('in_article'));
    assert.ok(placementKeys.includes('sidebar_sticky'));
    assert.ok(placementKeys.includes('home_section_breaks'));
    assert.ok(placementKeys.includes('mobile_sticky_footer'));
    assert.ok(placementKeys.includes('footer_banner'));
  });
});
