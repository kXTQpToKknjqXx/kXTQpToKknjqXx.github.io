
        import React, { useState, useEffect, useMemo } from 'react';
        import { createRoot } from 'react-dom/client';
        import {
            Search, AlertTriangle, ChevronLeft, ChevronRight,
            ChevronsLeft, ChevronsRight, MapPin, Facebook, Youtube,
            ShieldAlert, Siren, Globe, ArrowUp, ArrowLeft, ShieldCheck, HelpCircle
        } from 'lucide-react';
        import { checkSite, parseHost } from './broker-check.js';

        // --- CONSTANTS ---
        const TRANSLATIONS = {
            bg: {
                title: "Инвестиционни измами",
                subtitle: "ГДБОП-МВР",
                directorate: "Дирекция Киберпрестъпност, ГДБОП-МВР",
                address: 'град София, бул. "Александър Малинов", № 1, бариерата на 07 РУ-СДВР и ГДНП',
                openMap: "Отвори адреса в навигацията",
                searchPlaceholder: "Адрес на сайт, напр. primer.com",
                checkTitle: "Проверете сайта, преди да инвестирате",
                checkHint: "Поставете адреса на платформата. Ще го сверим с измамните сайтове по-долу, с предупрежденията на финансови регулатори и с дружествата, които имат право да предлагат инвестиции и криптоактиви в България.",
                checkButton: "Провери",
                fraudTitle: "Измамна платформа",
                fraudText: "Този сайт е в списъка на дирекция „Киберпрестъпност“ с платформи, използвани за измами. Не превеждайте пари и не давайте лични данни. Ако вече сте превели, свържете се веднага с банката си.",
                fraudAction: "Подайте сигнал",
                licensedTitle: "Сайт на лицензирано дружество",
                licensedText: "Този сайт е на:",
                licensedNote: "Уверете се, че адресът в браузъра Ви е точно този. Измамници се представят за лицензирани дружества по телефона и в чат приложения. Лицензът не означава, че инвестицията е без риск.",
                licensedEu: "Някои марки работят и чрез дружества извън ЕС. Проверете дали договорът е точно с посоченото дружество.",
                registerEsma: "регистър на ESMA за криптоактиви",
                registerMifid: "уведомления от държави в ЕС до КФН",
                registerCysec: "одобрени сайтове от кипърския регулатор CySEC",
                registerBroker: "списък на КФН с инвестиционните посредници",
                registerCrypto: "регистър на КФН за криптоактиви",
                similarTitle: "Внимание, възможна имитация",
                similarText: "Този адрес прилича на сайт на лицензирано дружество, но не е същият. Сайтът на дружеството е:",
                similarNote: "Не въвеждайте данни и не превеждайте пари, преди да се свържете с дружеството чрез посочения по-горе сайт.",
                regulatorTitle: "Предупреждение от финансов регулатор",
                regulatorText: "Този сайт е публикуван от регулатор като платформа без право да предлага инвестиции или криптоактиви. Предупреждението е от:",
                regulatorFsc: "Комисия за финансов надзор (КФН)",
                regulatorNote: "Не превеждайте пари и не давайте лични данни. Ако вече сте платили и не можете да си върнете парите, свържете се веднага с банката си и",
                regulatorReport: "подайте сигнал",
                regulatorAge: "Липсата на лиценз не винаги означава измама, а предупреждението може да е отпреди години. Проверете в КФН на безплатния телефон 0800 40 444.",
                warningFsc: "предупреждение на КФН",
                warningEsma: "списък на ESMA с нарушителите при криптоактивите",
                unknownTitle: "Не открихме този сайт",
                unknownText: "Проверяваме само платформи за инвестиции и криптоактиви. Банките и услугите за преводи и плащания обикновено не са в тези списъци.",
                unknownNote: "Ако Ви предлагат да инвестирате чрез този сайт, не превеждайте пари, преди да проверите дружеството. Попитайте Комисията за финансов надзор (КФН) на безплатния телефон 0800 40 444. Списъкът ни не обхваща всички посредници от други държави в ЕС.",
                unknownCrypto: "За криптоактиви: от 1 юли 2026 г. само лицензирани дружества могат да предлагат такива услуги в ЕС. Ако платформата не е в регистъра на ESMA, попитайте КФН, преди да я ползвате.",
                notNotifiedTitle: "Лиценз в Кипър, без нотификация за България",
                notNotifiedText: "Този сайт е на:",
                notNotifiedNote: "Дружеството е лицензирано от кипърския регулатор CySEC, но не го открихме в списъка на КФН с чуждестранните посредници, заявили услуги в България.",
                notNotifiedAsk: "Това не означава, че сайтът е измамен. Преди да инвестирате, попитайте КФН на безплатния телефон 0800 40 444 дали дружеството може да Ви предлага услуги.",
                partnerTitle: "Работи чрез лицензирани дружества",
                partnerText: "Самата платформа не е в регистрите, които проверяваме. Тя посочва, че услугите ѝ се предоставят от:",
                partnerSource: "страницата на платформата",
                addressTitle: "Въведете целия адрес",
                addressText: "Името не е достатъчно, защото измамниците ползват имена на истински дружества. Копирайте адреса от браузъра, например primer.com.",
                eik: "ЕИК",
                source: "Източник:",
                asOf: "към",
                checkFailed: "Проверката не работи в момента. Опитайте отново след малко.",
                countAll: "сайта на лицензирани дружества в проверката:",
                countCrypto: "за криптоактиви и",
                countInstruments: "за финансови инструменти",
                countBoth: "от тях са и в двете групи",
                fraudListTitle: "Списък с измамни сайтове",
                total: "общо",
                found: "намерени",
                noResults: "Няма намерени резултати",
                tryAnother: "Опитайте с друго име на домейн.",
                page: "Страница",
                of: "от",
                backToHome: "Към Началото",
                backHome: "Към Началото",
                important: "Важно Съобщение",
                warningText: "Списък на сайтове и домейни, за които дирекция Киберпрестъпност при ГДБОП-МВР е установила, че се използват за извършване на Инвестиционни измами! Ако Ви приканват или вече сте инвестирали средства в някои от тях, незабавно преустановете всякакви плащания и комуникация с измамниците и сигнализирайте полицията! Липсата на сайт в този списък не означава, че той не е измамен!",
                warningText2: "List of sites and domains that Bulgarian Cybercrime Unit consider to be used to commit Investment Fraud and Scams! If you are urged or have already invested in any of them, immediately stop all payments and communication with scammers and report to police! Absence of a site on this list does not mean that it is not fraudulent!",
                reportText: "Ако сте жертва или свидетел на киберпрестъпление, подайте сигнал в най-близкото районно полицейско управление или чрез",
                reportFormLink: "формата за подаване на сигнал",
                reportTo: "към дирекция",
                subDirectorate: "Киберпрестъпност",
                atMvr: "при ГДБОП-МВР",
                rights: "Всички права запазени.",
                partOf: "част от ГДБОП",
                reportCta: "Подай сигнал",
                toGdbop: "Част от ГДБОП →",
                loading: "Зареждане на домейни..."
            },
            en: {
                title: "Investment Fraud",
                subtitle: "GDCOC-MoI",
                directorate: "Cybercrime Directorate, GDCOC-MoI",
                address: 'Sofia, 1 Alexander Malinov Blvd, barrier of 07 RU-SDVR and GDNP',
                openMap: "Open address in navigation",
                searchPlaceholder: "Website address, e.g. example.com",
                checkTitle: "Check the website before you invest",
                checkHint: "Paste the platform's address. We compare it with the fraudulent sites below, with warnings from financial regulators and with the firms allowed to offer investments and crypto-assets in Bulgaria.",
                checkButton: "Check",
                fraudTitle: "Fraudulent platform",
                fraudText: "This site is on the Cybercrime Directorate's list of platforms used for fraud. Do not transfer money or share personal data. If you have already paid, contact your bank immediately.",
                fraudAction: "Submit a report",
                licensedTitle: "Website of a licensed firm",
                licensedText: "This site belongs to:",
                licensedNote: "Make sure the address in your browser is exactly this one. Fraudsters pose as licensed firms by phone and in chat apps. A licence does not mean the investment is free of risk.",
                licensedEu: "Some brands also operate through companies outside the EU. Check that your contract is with exactly this firm.",
                registerEsma: "ESMA register for crypto-assets",
                registerMifid: "EU notifications to the FSC",
                registerCysec: "domains approved by the Cypriot regulator CySEC",
                registerBroker: "FSC list of investment firms",
                registerCrypto: "FSC register for crypto-assets",
                similarTitle: "Warning: possible imitation",
                similarText: "This address looks like the website of a licensed firm, but it is not the same. The firm's website is:",
                similarNote: "Do not enter data or transfer money before contacting the firm through the website shown above.",
                regulatorTitle: "Warning from a financial regulator",
                regulatorText: "A regulator has published this site as a platform with no right to offer investments or crypto-assets. The warning is from:",
                regulatorFsc: "Financial Supervision Commission (FSC), Bulgaria",
                regulatorNote: "Do not transfer money or share personal data. If you have already paid and cannot get your money back, contact your bank immediately and",
                regulatorReport: "submit a report",
                regulatorAge: "The lack of a licence does not always mean fraud, and the warning may be years old. Check with the FSC on 0800 40 444 (toll-free in Bulgaria).",
                warningFsc: "FSC warning",
                warningEsma: "ESMA list of non-compliant crypto-asset entities",
                unknownTitle: "We did not find this site",
                unknownText: "We only check platforms for investments and crypto-assets. Banks and money transfer or payment services are usually not on these lists.",
                unknownNote: "If you are offered an investment through this site, do not transfer money before you check the firm. Ask the Financial Supervision Commission (FSC) on 0800 40 444 (toll-free in Bulgaria). Our list does not cover all firms from other EU countries.",
                unknownCrypto: "For crypto-assets: since 1 July 2026 only licensed firms may offer such services in the EU. If the platform is not in the ESMA register, ask the FSC before you use it.",
                notNotifiedTitle: "Licensed in Cyprus, not notified for Bulgaria",
                notNotifiedText: "This site belongs to:",
                notNotifiedNote: "The firm is licensed by the Cypriot regulator CySEC, but we did not find it in the FSC's list of foreign firms notified to offer services in Bulgaria.",
                notNotifiedAsk: "This does not mean the site is fraudulent. Before you invest, ask the FSC on 0800 40 444 (toll-free in Bulgaria) whether the firm may offer you services.",
                partnerTitle: "Works through licensed firms",
                partnerText: "The platform itself is not in the registers we check. It states that its services are provided by:",
                partnerSource: "the platform's own page",
                addressTitle: "Enter the full address",
                addressText: "A name is not enough, because fraudsters use the names of real firms. Copy the address from your browser, for example example.com.",
                eik: "UIC",
                source: "Source:",
                asOf: "as of",
                checkFailed: "The check is not working at the moment. Please try again shortly.",
                countAll: "websites of licensed firms in this check:",
                countCrypto: "for crypto-assets and",
                countInstruments: "for financial instruments",
                countBoth: "of them are in both groups",
                fraudListTitle: "List of fraudulent sites",
                total: "total",
                found: "found",
                noResults: "No results found",
                tryAnother: "Try another domain name.",
                page: "Page",
                of: "of",
                backToHome: "Back to Home",
                backHome: "Back to Home",
                important: "Important Message",
                warningText: "List of sites and domains that Bulgarian Cybercrime Unit consider to be used to commit Investment Fraud and Scams! If you are urged or have already invested in any of them, immediately stop all payments and communication with scammers and report to police! Square brackets added intentionally to prevent users from visiting bad website! Absence of a site on this list does not mean that it is not fraudulent!",
                warningText2: "List of sites and domains that Bulgarian Cybercrime Unit consider to be used to commit Investment Fraud and Scams! If you are urged or have already invested in any of them, immediately stop all payments and communication with scammers and report to police! Square brackets added intentionally to prevent users from visiting bad website! Absence of a site on this list does not mean that it is not fraudulent!",
                reportText: "If you are a victim or witness of a cybercrime, report it to the nearest district police station or through the",
                reportFormLink: "online report form",
                reportTo: "of the Directorate",
                subDirectorate: "Cybercrime",
                atMvr: "at GDCOC-MoI",
                rights: "All rights reserved.",
                partOf: "part of GDCOC",
                reportCta: "Submit a report",
                toGdbop: "Part of GDCOC →",
                loading: "Loading domains..."
            }
        };

        // --- DATA ---
        // Domains are fetched dynamically from data/investment-fraud-domains.json

        // --- COMPONENTS ---

        // 1. Police Lights Effect (Shared Component)
        const PoliceLights = () => {
            return (
                <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
                    {/* Blue Ambient - Top Left */}
                    <div className="absolute -top-40 -left-40 w-96 h-96 bg-police-blue rounded-full opacity-10 blur-[100px] animate-pulse-slow"></div>
                    {/* Red Ambient - Bottom Right */}
                    <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-police-red rounded-full opacity-10 blur-[100px] animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
                </div>
            );
        };

        // 2. Header
        const Header = ({ lang }) => {
            const t = TRANSLATIONS[lang];
            const [isLoaded, setIsLoaded] = useState(false);

            // Determine logo path based on language
            const logoPath = lang === 'en' ? 'images/logo-en.png' : 'images/logo.png';

            return (
                <header className="relative pt-28 sm:pt-20 md:pt-12 pb-8 px-4 flex flex-col items-center justify-center z-10">
                    <div className="relative mb-6">
                        {/* Glowing ring behind logo */}
                        <div className="absolute inset-0 bg-gdbop-blue rounded-full blur-[40px] opacity-20 animate-pulse"></div>
                        <img
                            src={logoPath}
                            alt="ГДБОП Logo"
                            className={`relative h-40 md:h-48 w-auto object-contain drop-shadow-2xl transition-all duration-1000 transform ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
                            onLoad={() => setIsLoaded(true)}
                            onError={(e) => {
                                e.currentTarget.src = "https://www.cybercrime.bg/images/logo.png";
                                e.currentTarget.onerror = null;
                            }}
                        />
                    </div>

                    <div className="text-center space-y-2 animate-float">
                        <h1 className="text-3xl md:text-4xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-gdbop-blue to-white drop-shadow-lg uppercase">
                            {t.title}
                        </h1>
                        <h2 className="text-xl md:text-2xl font-semibold tracking-widest text-slate-400 uppercase">
                            {t.subtitle}
                        </h2>
                    </div>

                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-transparent via-gdbop-blue to-transparent opacity-50"></div>
                </header>
            );
        };

        // 3. Warning Message Section
        const WarningSection = ({ lang }) => {
            const t = TRANSLATIONS[lang];
            return (
                <section className="container mx-auto px-4 mt-8 mb-8 z-10 relative">
                    <div className="glass-panel p-8 rounded-xl border-l-4 border-police-red cyber-glow flex flex-col items-center text-center">
                        <div className="flex items-center gap-3 mb-6">
                            <h3 className="text-2xl font-bold text-white uppercase tracking-wider">{t.important}</h3>
                        </div>

                        <div className="space-y-6 text-slate-200 text-lg leading-relaxed max-w-4xl">
                            <p>
                                <span dangerouslySetInnerHTML={{ __html: t.warningText.replace('Списък на сайтове и домейни', '<strong class="text-gdbop-blue">Списък на сайтове и домейни</strong>').replace('Инвестиционни измами', '<strong class="text-red-400">Инвестиционни измами</strong>').replace('List of sites and domains', '<strong class="text-gdbop-blue">List of sites and domains</strong>').replace('Investment Fraud and Scams', '<strong class="text-red-400">Investment Fraud and Scams</strong>') }} />
                            </p>

                            <div className="h-px bg-gradient-to-r from-transparent via-slate-600 to-transparent w-2/3 mx-auto"></div>

                            <p className="italic text-slate-400">
                                {t.warningText2}
                            </p>
                        </div>
                    </div>
                </section>
            );
        };

        // 4a. Result of a check
        const RESULT_STYLE = {
            fraud: { icon: AlertTriangle, box: 'border-red-500 bg-red-950/70', tint: 'text-red-300' },
            similar: { icon: AlertTriangle, box: 'border-amber-400 bg-amber-950/60', tint: 'text-amber-300' },
            regulator: { icon: AlertTriangle, box: 'border-orange-500 bg-orange-950/60', tint: 'text-orange-300' },
            licensed: { icon: ShieldCheck, box: 'border-emerald-400 bg-emerald-950/60', tint: 'text-emerald-300' },
            partner: { icon: HelpCircle, box: 'border-gdbop-blue bg-slate-800/80', tint: 'text-gdbop-blue' },
            notNotified: { icon: HelpCircle, box: 'border-gdbop-blue bg-slate-800/80', tint: 'text-gdbop-blue' },
            unknown: { icon: HelpCircle, box: 'border-slate-400 bg-slate-800/80', tint: 'text-slate-200' },
        };

        const CheckResult = ({ result, licensed, warnings, lang, t }) => {
            const { status, host, domain, partner, warning, entities = [] } = result;
            const style = RESULT_STYLE[status] || RESULT_STYLE.unknown;
            const day = (iso) => iso.split('-').reverse().join('.');
            const date = day(licensed.checked);
            const sources = (registers) => registers.filter((r) => licensed.sources[r]).map((r) => (
                <a key={r} href={licensed.sources[r]} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-white">
                    {t[`register${r[0].toUpperCase()}${r.slice(1)}`]}
                </a>
            ));
            const country = (code) => new Intl.DisplayNames([lang], { type: 'region' }).of(code);
            const firm = (e) => <><strong className="text-white">{e.name}</strong>{e.trade ? ` (${e.trade})` : ''}, {e.eik ? `${t.eik} ${e.eik}` : country(e.country)}</>;
            const registers = status === 'notNotified' ? ['mifid', 'cysec'] : entities.length ? [...new Set(entities.flatMap((e) => e.registers))] : Object.keys(licensed.sources);
            const title = t[`${status}Title`];
            // A warning is [source, date]: one of the FSC's own, or a country's in the ESMA list.
            const fsc = warning && warning[0].startsWith('fsc');

            return (
                <div className={`mt-6 p-5 md:p-6 rounded-xl border-l-4 ${style.box} text-left`}>
                    <div className={`flex items-start gap-3 ${style.tint}`}>
                        <style.icon size={28} className="flex-shrink-0" />
                        <div className="min-w-0">
                            <h4 className="text-xl font-bold">{title}</h4>
                            {host && <p className="font-mono text-white text-lg break-all">{host}</p>}
                        </div>
                    </div>
                    <div className="mt-4 space-y-3 text-slate-200 text-base leading-relaxed max-w-3xl">
                        {status === 'fraud' && <>
                            <p>{t.fraudText}</p>
                            <a href="https://report.cybercrime.bg" className="inline-block px-5 py-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold">{t.fraudAction}</a>
                        </>}
                        {status === 'licensed' && <>
                            <p>{t.licensedText}</p>
                            <ul className="space-y-2">{entities.map((e) => <li key={e.eik || e.name}>{firm(e)}</li>)}</ul>
                            <p>{t.licensedNote}</p>
                            {entities.some((e) => !e.eik) && <p>{t.licensedEu}</p>}
                        </>}
                        {status === 'regulator' && <>
                            <p>{t.regulatorText} <strong className="text-white">{fsc ? t.regulatorFsc : `${warnings.regulators[warning[0]]}, ${country(warning[0])}`}</strong>.</p>
                            <p>{t.regulatorNote} <a href="https://report.cybercrime.bg" className="text-white underline underline-offset-4 hover:text-orange-200">{t.regulatorReport}</a>.</p>
                            <p>{t.regulatorAge}</p>
                            <p className="text-sm text-slate-300">
                                {t.source} <a href={warnings.sources[fsc ? warning[0] : 'esma']} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-white">{fsc ? t.warningFsc : t.warningEsma}</a>{warning[1] && ` ${t.asOf} ${day(warning[1])}`}
                            </p>
                        </>}
                        {status === 'similar' && <>
                            <p>{t.similarText} <strong className="text-white font-mono inline-block max-w-full break-words">{domain}</strong> ({firm(entities[0])}).</p>
                            <p>{t.similarNote}</p>
                        </>}
                        {status === 'unknown' && <>
                            <p>{t.unknownText}</p>
                            <p>{t.unknownNote}</p>
                            <p>{t.unknownCrypto}</p>
                        </>}
                        {status === 'notNotified' && <>
                            <p>{t.notNotifiedText} {firm(entities[0])}.</p>
                            <p>{t.notNotifiedNote}</p>
                            <p>{t.notNotifiedAsk}</p>
                            <p>{t.licensedNote}</p>
                        </>}
                        {status === 'partner' && <>
                            <p>{t.partnerText}</p>
                            <ul className="space-y-2">{entities.map((e) => <li key={e.name}>{firm(e)}</li>)}</ul>
                            <p>{partner[lang]}</p>
                            <p>{t.licensedNote}</p>
                        </>}
                        {status === 'address' && <p>{t.addressText}</p>}
                        {!['fraud', 'address', 'regulator'].includes(status) && (
                            <p className="text-sm text-slate-300">
                                {t.source} {partner && <><a href={partner.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-white">{t.partnerSource}</a>; </>}{sources(registers).reduce((a, b) => [a, '; ', b])} {t.asOf} {date}
                            </p>
                        )}
                    </div>
                </div>
            );
        };

        // 4. Site check, and the searchable list of fraudulent domains
        const ITEMS_PER_PAGE = 30;

        const DomainSearch = ({ lang, domains = [], licensed, warnings, loading }) => {
            const t = TRANSLATIONS[lang];
            const [searchQuery, setSearchQuery] = useState('');
            const [currentPage, setCurrentPage] = useState(1);
            const [checked, setChecked] = useState('');
            // Without all lists an answer could be wrong, so none is given.
            const ready = domains.length > 0 && licensed !== null && warnings !== null;
            const result = useMemo(() => (ready && checked ? checkSite(checked, domains, licensed.entities, licensed.partners, warnings.sites, licensed.notNotified) : null), [checked, domains, licensed, warnings, ready]);

            // How many licensed sites the check knows, by the kind of register they come from.
            const counts = useMemo(() => {
                if (!licensed) return null;
                const sites = (registers) => new Set(licensed.entities.filter((e) => e.registers.some((r) => registers.includes(r))).flatMap((e) => e.sites));
                const crypto = sites(['crypto', 'esma']);
                const instruments = sites(['broker', 'mifid', 'cysec']);
                const all = new Set([...crypto, ...instruments]).size;
                return { all, crypto: crypto.size, instruments: instruments.size, both: crypto.size + instruments.size - all };
            }, [licensed]);

            // The menu link ends in #check; the page is drawn after the browser looked for it.
            useEffect(() => {
                if (window.location.hash === '#check') document.getElementById('check')?.scrollIntoView();
            }, []);

            const filteredDomains = useMemo(() => {
                if (loading) return [];
                if (!searchQuery.trim()) return domains;
                const lowerQuery = (parseHost(searchQuery) || searchQuery.trim()).toLowerCase();
                return domains.filter(domain => domain.toLowerCase().includes(lowerQuery));
            }, [searchQuery, domains, loading]);

            useEffect(() => {
                setCurrentPage(1);
            }, [searchQuery]);

            const totalPages = Math.ceil(filteredDomains.length / ITEMS_PER_PAGE);
            const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
            const paginatedDomains = filteredDomains.slice(startIndex, startIndex + ITEMS_PER_PAGE);

            const highlightMatch = (text, query) => {
                if (!query.trim()) return text;
                const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const regex = new RegExp(`(${escapedQuery})`, 'gi');
                const parts = text.split(regex);

                return parts.map((part, index) =>
                    part.toLowerCase() === query.toLowerCase() ? (
                        <span key={index} className="text-police-red font-bold underline decoration-wavy">{part}</span>
                    ) : (
                        part
                    )
                );
            };

            const PaginationButton = ({ onClick, disabled, active, children }) => (
                <button
                    onClick={onClick}
                    disabled={disabled}
                    className={`
                        w-10 h-10 flex items-center justify-center rounded-lg transition-all duration-300
                        ${disabled ? 'opacity-30 cursor-not-allowed' : 'hover:scale-110'}
                        ${active
                            ? 'bg-gdbop-blue text-slate-900 font-bold shadow-[0_0_15px_rgba(71,168,246,0.5)]'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'}
                    `}
                >
                    {children}
                </button>
            );

            // Logic to display limited page numbers
            const getPageNumbers = () => {
                const pages = [];
                if (totalPages <= 7) {
                    for (let i = 1; i <= totalPages; i++) pages.push(i);
                } else {
                    if (currentPage <= 4) {
                        for (let i = 1; i <= 5; i++) pages.push(i);
                        pages.push('...');
                        pages.push(totalPages);
                    } else if (currentPage >= totalPages - 3) {
                        pages.push(1);
                        pages.push('...');
                        for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
                    } else {
                        pages.push(1);
                        pages.push('...');
                        pages.push(currentPage - 1);
                        pages.push(currentPage);
                        pages.push(currentPage + 1);
                        pages.push('...');
                        pages.push(totalPages);
                    }
                }
                return pages;
            };

            return (
                <section id="check" className="container mx-auto px-4 pb-12 z-10 relative flex-grow scroll-mt-24">
                    {/* Site check */}
                    <div className="glass-panel p-6 rounded-xl mb-8">
                        <h3 className="text-2xl font-bold text-white mb-2"><label htmlFor="site">{t.checkTitle}</label></h3>
                        <p id="site-hint" className="text-slate-300 mb-5 max-w-3xl">{t.checkHint}</p>
                        <form onSubmit={(e) => { e.preventDefault(); setChecked(searchQuery.trim()); }} className="flex flex-col md:flex-row gap-4">
                            <div className="relative flex-grow group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Search className="h-5 w-5 text-gdbop-blue group-hover:text-white transition-colors" />
                                </div>
                                <input
                                    id="site"
                                    type="text"
                                    inputMode="url"
                                    autoCapitalize="none"
                                    autoCorrect="off"
                                    spellCheck={false}
                                    maxLength={300}
                                    aria-describedby="site-hint"
                                    className="block w-full pl-12 pr-4 py-4 bg-slate-900/80 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-gdbop-blue focus:ring-1 focus:ring-gdbop-blue transition-all"
                                    placeholder={t.searchPlaceholder}
                                    value={searchQuery}
                                    onChange={(e) => { setSearchQuery(e.target.value); setChecked(''); }}
                                />
                            </div>
                            <button type="submit" disabled={loading} className="px-8 py-4 rounded-lg bg-gdbop-blue hover:bg-white text-slate-900 font-bold transition-colors disabled:opacity-50">
                                {t.checkButton}
                            </button>
                        </form>
                        {counts && (
                            <p className="mt-4 text-sm text-slate-300">
                                <strong className="text-white">{counts.all}</strong> {t.countAll} <strong className="text-white">{counts.crypto}</strong> {t.countCrypto} <strong className="text-white">{counts.instruments}</strong> {t.countInstruments}{counts.both > 0 && ` (${counts.both} ${t.countBoth})`}
                            </p>
                        )}
                        <div role="status">
                            {result && <CheckResult result={result} licensed={licensed} warnings={warnings} lang={lang} t={t} />}
                            {checked && !loading && !ready && <p className="mt-6 text-amber-300">{t.checkFailed}</p>}
                        </div>
                    </div>

                    {/* List of fraudulent sites */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                        <h3 className="text-2xl font-bold text-white">{t.fraudListTitle}</h3>
                        <div className="flex gap-4 text-sm font-medium">
                            <div className="px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-gdbop-blue whitespace-nowrap">
                                <span className="font-bold text-white">{loading ? '...' : domains.length}</span> {t.total}
                            </div>
                            <div className="px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-red-400 whitespace-nowrap">
                                <span className="font-bold text-white">{loading ? '...' : filteredDomains.length}</span> {t.found}
                            </div>
                        </div>
                    </div>

                    {/* Results Grid */}
                    <div className="glass-panel rounded-xl overflow-hidden border-t-0">
                        {loading ? (
                            <div className="p-16 text-center flex flex-col items-center justify-center">
                                <div className="w-12 h-12 border-4 border-gdbop-blue border-t-transparent rounded-full animate-spin mb-4"></div>
                                <p className="text-slate-400 font-mono">{t.loading}</p>
                            </div>
                        ) : filteredDomains.length > 0 ? (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-slate-800/50">
                                    {paginatedDomains.map((domain, index) => (
                                        <div
                                            key={`${domain}-${index}`}
                                            className="p-5 bg-gdbop-dark/80 hover:bg-slate-800 transition-colors duration-300 flex items-center gap-3 border-b border-slate-800/50 group"
                                        >
                                            <Globe className="text-slate-600 group-hover:text-gdbop-blue transition-colors w-4 h-4" />
                                            <span className="font-mono text-slate-300 text-lg tracking-wide select-all truncate w-full group-hover:text-white">
                                                {highlightMatch(domain, searchQuery)}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="p-6 border-t border-slate-700 bg-gdbop-dark/50 flex flex-col sm:flex-row justify-between items-center gap-4">
                                        <div className="text-sm text-slate-400 font-medium">
                                            {t.page} <span className="text-white">{currentPage}</span> {t.of} <span className="text-white">{totalPages}</span>
                                        </div>
                                        <div className="flex items-center gap-2 flex-wrap justify-center">
                                            <PaginationButton
                                                onClick={() => setCurrentPage(1)}
                                                disabled={currentPage === 1}
                                            >
                                                <ChevronsLeft size={18} />
                                            </PaginationButton>

                                            <PaginationButton
                                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                                disabled={currentPage === 1}
                                            >
                                                <ChevronLeft size={18} />
                                            </PaginationButton>

                                            <div className="flex gap-1 mx-2">
                                                {getPageNumbers().map((page, idx) => (
                                                    <PaginationButton
                                                        key={idx}
                                                        onClick={() => typeof page === 'number' ? setCurrentPage(page) : null}
                                                        disabled={page === '...'}
                                                        active={page === currentPage}
                                                    >
                                                        {page}
                                                    </PaginationButton>
                                                ))}
                                            </div>

                                            <PaginationButton
                                                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                                disabled={currentPage === totalPages}
                                            >
                                                <ChevronRight size={18} />
                                            </PaginationButton>

                                            <PaginationButton
                                                onClick={() => setCurrentPage(totalPages)}
                                                disabled={currentPage === totalPages}
                                            >
                                                <ChevronsRight size={18} />
                                            </PaginationButton>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="p-16 text-center flex flex-col items-center justify-center opacity-70">
                                <div className="bg-slate-800 p-6 rounded-full mb-4">
                                    <Search size={48} className="text-slate-500" />
                                </div>
                                <h4 className="text-xl font-bold text-white mb-2">{t.noResults}</h4>
                                <p className="text-slate-400">{t.tryAnother}</p>
                            </div>
                        )}
                    </div>
                </section>
            );
        };

        // 5. Footer
        const Footer = ({ lang }) => {
            const t = TRANSLATIONS[lang];
            return (
                <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 py-12 z-10 relative">
                    <div className="container mx-auto px-4 flex flex-col items-center text-center gap-8">

                        {/* Report Info */}
                        <div className="max-w-4xl p-6 rounded-lg bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700 shadow-lg">
                            <p className="text-white text-lg leading-relaxed font-medium">
                                {t.reportText} <a href="https://report.cybercrime.bg" className="underline decoration-gdbop-blue/60 underline-offset-4 hover:text-gdbop-blue transition-colors">{t.reportFormLink}</a> {t.reportTo} <span className="text-gdbop-blue font-bold">{t.subDirectorate}</span> {t.atMvr}
                            </p>
                        </div>

                        <div>
                            <h4 className="text-white text-lg font-bold mb-2 uppercase tracking-wide">
                                {t.directorate}
                            </h4>
                            <p className="max-w-md mx-auto mb-6 text-slate-400">
                                {t.address}
                            </p>
                            <a
                                href="https://maps.app.goo.gl/dVYVvWKt1sPPhiU49"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-gdbop-blue hover:text-white transition-colors border border-gdbop-blue/30 px-6 py-3 rounded-full hover:bg-gdbop-blue/10 group"
                            >
                                <MapPin size={18} className="group-hover:animate-bounce" />
                                <span>{t.openMap}</span>
                            </a>
                        </div>

                        <div className="flex gap-6 mt-2">
                            <a
                                href="https://www.facebook.com/www.cybercrime.bg"
                                target="_blank"
                                rel="noreferrer"
                                className="p-3 bg-slate-800 rounded-full hover:bg-[#1877F2] hover:text-white transition-all duration-300 transform hover:scale-110 border border-slate-700"
                                aria-label="Facebook"
                            >
                                <Facebook size={24} />
                            </a>
                            <a
                                href="https://www.youtube.com/user/bgcybercrime"
                                target="_blank"
                                rel="noreferrer"
                                className="p-3 bg-slate-800 rounded-full hover:bg-[#FF0000] hover:text-white transition-all duration-300 transform hover:scale-110 border border-slate-700"
                                aria-label="YouTube"
                            >
                                <Youtube size={24} />
                            </a>
                            <a
                                href="https://www.tiktok.com/@cybercrime.bg"
                                target="_blank"
                                rel="noreferrer"
                                className="p-3 bg-slate-800 rounded-full hover:bg-black hover:text-white border border-slate-700 hover:border-white transition-all duration-300 transform hover:scale-110"
                                aria-label="TikTok"
                            >
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                                </svg>
                            </a>
                        </div>

                        <div className="mt-8 text-xs text-slate-600 w-full flex flex-col items-center gap-4 border-t border-slate-900 pt-6">
                            <a
                                href="https://gdbop.bg"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 text-gdbop-blue hover:text-white transition-all duration-300 transform hover:scale-105 group/footer-link py-2"
                            >
                                <img
                                    src={lang === 'en' ? 'images/gdcoc_logo_en.png' : 'images/gdcoc_logo_bg.png'}
                                    alt="GDCOC Logo"
                                    className="h-8 w-auto drop-shadow-md"
                                />
                                <span className="uppercase tracking-widest font-bold text-sm">
                                    {t.toGdbop}
                                </span>
                            </a>

                            <span>
                                &copy; {new Date().getFullYear()} Киберпрестъпност ГДБОП. {t.rights}
                            </span>
                        </div>
                    </div>
                </footer>
            );
        };

        // Back to Top Button Component
        const BackToTop = () => {
            const [isVisible, setIsVisible] = useState(false);

            useEffect(() => {
                const toggleVisibility = () => {
                    if (window.pageYOffset > 300) {
                        setIsVisible(true);
                    } else {
                        setIsVisible(false);
                    }
                };

                window.addEventListener('scroll', toggleVisibility);

                return () => window.removeEventListener('scroll', toggleVisibility);
            }, []);

            const scrollToTop = () => {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            };

            return (
                <button
                    onClick={scrollToTop}
                    className={`fixed bottom-8 right-8 z-50 p-4 bg-gdbop-blue text-white rounded-full shadow-[0_0_15px_rgba(71,168,246,0.5)] border border-white/20 transition-all duration-300 hover:scale-110 hover:bg-blue-600 focus:outline-none group ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'
                        }`}
                    aria-label="Back to top"
                >
                    <ArrowUp className="w-6 h-6 group-hover:-translate-y-1 transition-transform" />
                </button>
            );
        };

        // --- MAIN APP ---
        const App = () => {
            const [lang, setLang] = useState('bg');
            const [domains, setDomains] = useState([]);
            const [licensed, setLicensed] = useState(null);
            const [warnings, setWarnings] = useState(null);
            const [loading, setLoading] = useState(true);

            useEffect(() => {
                const load = async (path) => {
                    const response = await fetch(path);
                    if (!response.ok) throw new Error(`Failed to fetch ${path}`);
                    return response.json();
                };
                const fraudList = load('data/investment-fraud-domains.json')
                    .then((data) => setDomains(Array.isArray(data) ? data.filter((d) => typeof d === 'string') : []));
                const licensedList = load('data/licensed-intermediaries.json')
                    .then((data) => setLicensed(Array.isArray(data.entities) && data.entities.length && data.sources && data.checked ? data : null));
                const warningList = load('data/regulator-warnings.json')
                    .then((data) => setWarnings(data.sites && data.sources && data.regulators ? data : null));
                Promise.allSettled([fraudList, licensedList, warningList]).then((results) => {
                    results.filter((r) => r.status === 'rejected').forEach((r) => console.error('Error loading a list:', r.reason));
                    setLoading(false);
                });
            }, []);

            return (
                <>
                    <div className="scanlines"></div>
                    <PoliceLights />

                    {/* Back to Home Button (Absolute) */}
                    <a
                        href="index.html"
                        className="fixed top-6 left-6 z-50 flex items-center gap-2 px-4 py-2 bg-slate-900/80 backdrop-blur-md border border-slate-700/50 rounded-full text-slate-300 hover:text-white hover:border-white transition-all group"
                    >
                        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                        <span className="font-bold text-sm tracking-wide hidden sm:inline">{TRANSLATIONS[lang].backHome}</span>
                    </a>

                    {/* Controls (Top Right) */}
                    <div className="fixed top-6 right-6 z-50 flex items-center gap-3 px-3 py-1.5 bg-slate-900/80 backdrop-blur-md border border-slate-700/50 rounded-full">
                        {/* GDCOC Link */}
                        <a
                            href="https://report.cybercrime.bg"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="report-cta text-[11px] mr-1"
                        >
                            {TRANSLATIONS[lang].reportCta}
                        </a>

                        {/* Language Toggle */}
                        <button
                            onClick={() => setLang(lang === 'bg' ? 'en' : 'bg')}
                            className="flex items-center gap-2 px-3 py-1 bg-slate-800 border border-slate-700/50 rounded-full text-gdbop-blue hover:bg-gdbop-blue hover:text-white hover:border-white transition-all duration-300 group"
                        >
                            <Globe size={14} className="group-hover:rotate-180 transition-transform duration-500" />
                            <span className="font-bold font-mono text-xs uppercase tracking-wider">{lang === 'bg' ? 'EN' : 'BG'}</span>
                        </button>
                    </div>

                    <Header lang={lang} />
                    <WarningSection lang={lang} />
                    <DomainSearch lang={lang} domains={domains} licensed={licensed} warnings={warnings} loading={loading} />
                    <Footer lang={lang} />
                    <BackToTop />
                </>
            );
        };

        const root = createRoot(document.getElementById('root'));
        root.render(<App />);
    
