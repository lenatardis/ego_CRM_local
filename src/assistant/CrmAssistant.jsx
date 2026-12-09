// Demo build: the AI assistant in the CRM (workspace POSSIBLE_MIGRATION_PLAN.md, "Assistant only").
// The shared chat (./shared) with what is the CRM's own: the function's URL, its lookups, links and texts.
// Shown on staff pages only, after login; not at all when REACT_APP_ASSISTANT_URL isn't set (local builds).

import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AssistantChat from './shared/AssistantChat';
import { crmHelpPath, runCrmTool } from './crmTools';
import i18n, { t } from '../i18n';

const ASSISTANT_URL = process.env.REACT_APP_ASSISTANT_URL;

/** The order a staff page is about, from its route (/products/4240, /order_status/4240, …). */
const ORDER_ROUTE = /^\/(?:order|products|deliveryNP|deliveryUKR|order_status|calculator)\/(\d+)/;

const CrmAssistant = () => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    if (!ASSISTANT_URL) return null;
    const orderId = pathname.match(ORDER_ROUTE)?.[1];

    return (
        <AssistantChat
            url={ASSISTANT_URL}
            app="crm"
            role="manager"
            lang={i18n.language === 'en' ? 'en' : 'uk'}
            t={t}
            runTool={runCrmTool}
            // tool links carry a route; help links a page key, opened for the order on screen
            resolveLink={(link) => (typeof link?.path === 'string' ? link.path : crmHelpPath(link?.page, orderId))}
            navigate={navigate}
            subtitle={t('Замовлення, ціни, склад і як працює CRM')}
            suggestions={[t('Що із замовленням 4240?'), t('Скільки коштує полуторний сатин для Інстаграму?'), t('Як додати рахунок?')]}
            storageKey="ego-demo:crm:assistantChat"
            style={{ '--assistant-accent': '#573971', '--assistant-z': 8, '--assistant-phone-bottom': '92px' }}
        />
    );
};

export default CrmAssistant;
