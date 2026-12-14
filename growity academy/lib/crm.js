/**
 * Server-side CRM dispatcher for Growity Academy.
 * Supports Generic Webhooks (n8n / Zapier / Make / Pabbly), HubSpot, Zoho, and Google Sheets.
 */

const SYNC_TIMEOUT_MS = 8000;

function buildLeadPayload(lead) {
  return {
    event: 'growity.lead.created',
    leadId: lead.id,
    name: lead.name,
    phone: lead.phone,
    email: lead.email || '',
    course: lead.course,
    mode: lead.mode || '',
    message: lead.message || '',
    stage: lead.stage || 'New',
    sourcePage: lead.sourcePage || '/',
    utm: {
      source: lead.utmSource || '',
      medium: lead.utmMedium || '',
      campaign: lead.utmCampaign || ''
    },
    createdAt: lead.createdAt
  };
}

async function postJson(url, body, headers = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SYNC_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    const text = await res.text();
    return {
      ok: res.ok,
      status: res.status,
      snippet: text.slice(0, 300)
    };
  } finally {
    clearTimeout(timer);
  }
}

async function dispatchToHubSpot(lead, crmCfg) {
  // Prefer Private App Contacts API if token is set, else HubSpot Forms API v3
  if (crmCfg.hubspotPrivateToken) {
    const nameParts = String(lead.name || '').trim().split(/\s+/);
    const firstname = nameParts[0] || '';
    const lastname = nameParts.slice(1).join(' ');
    const payload = {
      properties: {
        email: lead.email || `lead-${lead.id}@noemail.growity.in`,
        firstname,
        lastname,
        phone: lead.phone,
        hs_lead_status: 'NEW',
        message: `[${lead.course} | ${lead.mode || 'Any'}] ${lead.message || ''}`.trim()
      }
    };
    return postJson('https://api.hubapi.com/crm/v3/objects/contacts', payload, {
      Authorization: `Bearer ${crmCfg.hubspotPrivateToken}`
    });
  }

  if (crmCfg.hubspotPortalId && crmCfg.hubspotFormGuid) {
    const url = `https://api.hsforms.com/submissions/v3/integration/submit/${encodeURIComponent(crmCfg.hubspotPortalId)}/${encodeURIComponent(crmCfg.hubspotFormGuid)}`;
    const fields = [
      { name: 'firstname', value: lead.name },
      { name: 'phone', value: lead.phone },
      { name: 'email', value: lead.email || `lead-${lead.id}@noemail.growity.in` },
      { name: 'message', value: `Course: ${lead.course} (${lead.mode || ''}) - ${lead.message || ''}` }
    ];
    return postJson(url, {
      fields,
      context: { pageUri: lead.sourcePage || '/', pageName: 'Growity Academy Enquiry' }
    });
  }

  return { ok: false, status: 0, snippet: 'HubSpot Portal/Form GUID or Private App Token is not configured.' };
}

async function dispatchLeadToCRM(lead, crmCfg) {
  const provider = (crmCfg && crmCfg.provider) || 'internal_only';
  const timestamp = new Date().toISOString();

  if (provider === 'internal_only') {
    return {
      status: 'internal_only',
      provider,
      lastSyncedAt: timestamp,
      message: 'Stored in built-in Growity CRM pipeline.'
    };
  }

  try {
    let result;
    const payload = buildLeadPayload(lead);

    if (provider === 'webhook') {
      if (!crmCfg.webhookUrl) {
        return { status: 'failed', provider, lastSyncedAt: timestamp, message: 'Webhook URL is empty.' };
      }
      const headers = {};
      if (crmCfg.webhookAuthHeader) {
        headers.Authorization = crmCfg.webhookAuthHeader;
      }
      result = await postJson(crmCfg.webhookUrl, payload, headers);
    } else if (provider === 'hubspot') {
      result = await dispatchToHubSpot(lead, crmCfg);
    } else if (provider === 'zoho') {
      if (!crmCfg.zohoWebhookUrl) {
        return { status: 'failed', provider, lastSyncedAt: timestamp, message: 'Zoho Webhook URL is empty.' };
      }
      result = await postJson(crmCfg.zohoWebhookUrl, payload);
    } else if (provider === 'googlesheets') {
      if (!crmCfg.googleSheetsUrl) {
        return { status: 'failed', provider, lastSyncedAt: timestamp, message: 'Google Sheets Web App URL is empty.' };
      }
      result = await postJson(crmCfg.googleSheetsUrl, payload);
    } else {
      return { status: 'failed', provider, lastSyncedAt: timestamp, message: `Unsupported CRM provider: ${provider}` };
    }

    return {
      status: result.ok ? 'synced' : 'failed',
      provider,
      httpStatus: result.status,
      lastSyncedAt: timestamp,
      message: result.ok
        ? `Synced to ${provider} (HTTP ${result.status})`
        : `CRM responded HTTP ${result.status}: ${result.snippet}`
    };
  } catch (err) {
    return {
      status: 'failed',
      provider,
      lastSyncedAt: timestamp,
      message: err.name === 'AbortError' ? 'CRM request timed out after 8s' : (err.message || 'Network error')
    };
  }
}

module.exports = { dispatchLeadToCRM, buildLeadPayload };
