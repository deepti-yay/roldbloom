/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { X, Plus, Minus, ArrowRight } from 'lucide-react';
import { initStoryEngine, StoryController } from './storyEngine';

type DrawerKind = 'bag' | 'search' | 'chat' | 'menu' | 'story-note' | null;

interface CatalogItem {
  id: string;
  name: string;
  subtitle: string;
  weight: string;
  price: number;
}

const CATALOG: CatalogItem[] = [
  {
    id: 'harvest-bar',
    name: 'No. 01 — Orchard Fruit & Nut Bar',
    subtitle: '42% alpine milk chocolate · roasted hazelnuts, almonds, pistachios · wild raspberries & cranberries',
    weight: '195 g',
    price: 28,
  },
  {
    id: 'cellar-reserve',
    name: 'No. 02 — Harvest Reserve Gift Box',
    subtitle: 'Three signature fruit & nut bars · single-origin cacao & candied citrus pairing notes',
    weight: '585 g',
    price: 78,
  },
  {
    id: 'dark-curls-tin',
    name: 'No. 03 — Roasted Nuts & Cacao Curls',
    subtitle: 'Caramelized Piedmont hazelnuts, California almonds & 74% dark chocolate ribbons',
    weight: '220 g',
    price: 24,
  },
];

const CHAPTERS = [
  { num: 1, title: 'Break the Ordinary', desc: 'Hollow milk-chocolate shell' },
  { num: 2, title: 'Orchard at Heart', desc: 'Natural fruits & roasted nuts fall in' },
  { num: 3, title: 'Curls Within', desc: 'Tempered chocolate & dark curls pour' },
  { num: 4, title: 'Sealed in Chocolate', desc: 'Eight-square lid seals the bar' },
  { num: 5, title: 'Harvest Inside', desc: 'Slate plate & snap reveal' },
];

export default function App() {
  const controllerRef = useRef<StoryController | null>(null);
  const [activeDrawer, setActiveDrawer] = useState<DrawerKind>(null);
  const [activeSection, setActiveSection] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<Record<string, number>>({ 'harvest-bar': 1 });
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{ from: 'host' | 'guest'; text: string }[]>([
    {
      from: 'host',
      text: 'Welcome to Roldbloom. Ask about our roasted hazelnuts, pistachios, wild berries, or cacao pairings.',
    },
  ]);

  useEffect(() => {
    const ctrl = initStoryEngine({
      onSectionChange: (sec) => setActiveSection(sec),
    });
    controllerRef.current = ctrl;
    return () => {
      ctrl.destroy();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.setModalOpen(activeDrawer !== null);
  }, [activeDrawer]);

  const totalItems = Object.values(cart).reduce((sum, q) => sum + q, 0);
  const subtotal = CATALOG.reduce((sum, item) => sum + (cart[item.id] || 0) * item.price, 0);

  const handleNavLink = (e: React.MouseEvent, action: () => void) => {
    e.preventDefault();
    setActiveDrawer(null);
    action();
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    controllerRef.current?.nextSection();
  };

  const adjustQty = (id: string, delta: number) => {
    setOrderPlaced(false);
    setCart((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const q = chatInput.trim();
    if (!q) return;
    setChatInput('');
    let reply =
      'Each Roldbloom bar is tempered around whole roasted Piedmont hazelnuts, almonds, green pistachios, wild raspberries, cranberries, and candied orange peel.';
    const lower = q.toLowerCase();
    if (lower.includes('pair') || lower.includes('wine') || lower.includes('drink')) {
      reply =
        'Serve at 19°C alongside single-origin espresso, toasted oolong tea, or late-harvest tawny port.';
    } else if (lower.includes('allerg') || lower.includes('dairy') || lower.includes('nut')) {
      reply =
        'Our Orchard Fruit & Nut bar contains whole hazelnuts, almonds, pistachios, pecan halves, and alpine milk solids.';
    } else if (lower.includes('ship') || lower.includes('deliver') || lower.includes('visit')) {
      reply =
        'Chilled courier dispatch leaves our Zürich atelier Tuesday through Thursday. Our tasting room welcomes guests Thursday–Sunday.';
    }
    setChatMessages((prev) => [...prev, { from: 'guest', text: q }, { from: 'host', text: reply }]);
  };

  const renderDashes = (activeIdx: number) => (
    <div className="dash" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className={n === activeIdx ? 'on' : undefined} />
      ))}
    </div>
  );

  const renderChevron = () => (
    <button
      type="button"
      className="chev"
      aria-label="Next section"
      onClick={handleNext}
    >
      <svg viewBox="0 0 16 34" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M2 2l12 15L2 32" />
      </svg>
    </button>
  );

  const renderChatBtn = (variant: 'dark' | 'light' | 'red', withDots = false, extraClass = '') => (
    <button
      type="button"
      className={`chat chat-${variant} ${extraClass}`.trim()}
      aria-label="Open chocolatier concierge"
      onClick={() => setActiveDrawer('chat')}
    >
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3.5c-5 0-9 3.3-9 7.5 0 2.3 1.2 4.3 3.1 5.7L5.4 20.5l4.3-2.3c.7.2 1.5.3 2.3.3 5 0 9-3.4 9-7.5S17 3.5 12 3.5z"
          fill="currentColor"
        />
        {withDots && (
          <>
            <circle cx="8" cy="11" r="1.2" fill="#2A0F0D" />
            <circle cx="12" cy="11" r="1.2" fill="#2A0F0D" />
            <circle cx="16" cy="11" r="1.2" fill="#2A0F0D" />
          </>
        )}
      </svg>
    </button>
  );

  return (
    <>
      <div id="spacer" />

      {/* Layer 0: Radial gradient backgrounds */}
      <div id="bgs">
        <div className="bg bg1" />
        <div className="bg bg2" />
        <div className="bg bg3" />
        <div className="bg bg4" />
      </div>

      {/* Layer 1: Floor shadow */}
      <div id="shadow" />

      {/* Layer 2: Three.js 3D Fruits & Nuts Chocolate Bar Canvas */}
      <canvas id="gl" />

      {/* Layer 3: Section text panels */}
      <div id="texts">
        {/* Section 1 */}
        <section
          id="t1"
          className="sec sec-ink"
          style={{ '--hov': '#F2E8DA' } as React.CSSProperties}
        >
          <h1 className="reveal">
            BREAK
            <br />
            THE
            <br />
            ORDINARY
          </h1>
          <div className="copy reveal">
            <p className="opening-line">Melt into the moment.</p>
            <p>
              A hollow chocolate shell,
              <br />
              crafted to be filled.
              <br />
              Pure cacao. Endless possibility.
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => setActiveDrawer('bag')}
            >
              SHOP NOW
            </button>
          </div>
          <div className="dash reveal" aria-hidden="true">
            <i className="on" />
            <i />
            <i />
            <i />
            <i />
          </div>
          <button
            type="button"
            className="chev reveal"
            aria-label="Next section"
            onClick={handleNext}
          >
            <svg viewBox="0 0 16 34" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M2 2l12 15L2 32" />
            </svg>
          </button>
          {renderChatBtn('dark', true, 'reveal')}
        </section>

        {/* Section 2 */}
        <section
          id="t2"
          className="sec sec-light"
          style={{ '--hov': '#8E2A2C' } as React.CSSProperties}
        >
          <h1>
            ORCHARD
            <br />
            AT HEART
          </h1>
          <div className="copy">
            <p>
              Roasted hazelnuts, almonds, pistachios
              <br />
              and wild berries cascade inside.
              <br />
              Whole fruit. Natural crunch.
            </p>
            <button type="button" className="btn" onClick={handleNext}>
              READ MORE
            </button>
          </div>
          {renderDashes(2)}
          {renderChevron()}
          {renderChatBtn('light')}
        </section>

        {/* Section 3 */}
        <section
          id="t3"
          className="sec sec-ink"
          style={{ '--hov': '#F8F1E7' } as React.CSSProperties}
        >
          <h1>
            CURLS
            <br />
            WITHIN
          </h1>
          <div className="copy">
            <p>
              Every berry and nut enveloped
              <br />
              in tempered ribbons and dark curls.
              <br />
              Texture meets temptation.
            </p>
            <button type="button" className="btn btn-filled" onClick={handleNext}>
              READ MORE
            </button>
          </div>
          {renderDashes(3)}
          {renderChevron()}
          {renderChatBtn('red')}
        </section>

        {/* Sections 4 & 5 */}
        <section
          id="t4"
          className="sec sec-light"
          style={{ '--hov': '#1A0807' } as React.CSSProperties}
        >
          <div id="g4" className="t4-group">
            <h1>
              SEALED IN
              <br />
              CHOCOLATE
            </h1>
            <div className="copy">
              <p>
                A lid of pure chocolate
                <br />
                closes over every harvest layer.
                <br />
                Nothing escapes until you break it.
              </p>
              <button type="button" className="btn" onClick={handleNext}>
                READ MORE
              </button>
            </div>
            {renderDashes(4)}
          </div>

          <div id="g5" className="t4-group">
            <h1 id="h5a">
              MADE TO
              <br />
              CRACK
            </h1>
            <h1 id="h5b">
              HARVEST
              <br />
              INSIDE
            </h1>
            <div className="copy">
              <p>
                Real orchard berries and roasted nuts,
                <br />
                wrapped in pure chocolate.
                <br />
                A little indulgence goes a long way.
              </p>
              <p className="bottom-line">One bite is a myth.</p>
              <button
                type="button"
                className="btn"
                onClick={() => setActiveDrawer('story-note')}
              >
                READ MORE
              </button>
            </div>
            {renderDashes(5)}
          </div>

          {renderChevron()}
          {renderChatBtn('light')}
        </section>
      </div>

      {/* Layer 5: Solid pinned navigation */}
      <nav id="nav" aria-label="Primary navigation">
        <button
          type="button"
          className="nav-burger"
          aria-label="Open menu"
          onClick={() => setActiveDrawer('menu')}
        >
          <span />
          <span />
          <span />
        </button>

        <div className="nav-links nav-links-left">
          <a href="/" onClick={(e) => handleNavLink(e, () => setActiveDrawer('bag'))}>
            Shop
          </a>
          <a
            href="/"
            onClick={(e) => handleNavLink(e, () => controllerRef.current?.goToSection(3))}
          >
            Cellar
          </a>
          <a
            href="/"
            onClick={(e) => handleNavLink(e, () => controllerRef.current?.goToSection(2))}
          >
            Inside
          </a>
          <a
            href="/"
            onClick={(e) => handleNavLink(e, () => controllerRef.current?.goToSection(4))}
          >
            Story
          </a>
        </div>

        <a
          href="/"
          className="nav-logo"
          onClick={(e) => handleNavLink(e, () => controllerRef.current?.goToSection(1))}
        >
          <span className="logo-name">ROLDBLOOM</span>
          <span className="logo-sub">FRUITS, NUTS &amp; CACAO</span>
        </a>

        <div className="nav-links nav-links-right">
          <a
            href="/"
            onClick={(e) => handleNavLink(e, () => controllerRef.current?.goToSection(1))}
          >
            Home
          </a>
          <a href="/" onClick={(e) => handleNavLink(e, () => setActiveDrawer('bag'))}>
            Gifts
          </a>
          <a href="/" onClick={(e) => handleNavLink(e, () => setActiveDrawer('story-note'))}>
            Visit
          </a>
        </div>

        <div className="nav-icons">
          <button
            type="button"
            className="nav-icon-btn"
            aria-label="Search"
            onClick={() => setActiveDrawer('search')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <line x1="15.1" y1="15.1" x2="21" y2="21" />
            </svg>
          </button>

          <button
            type="button"
            className="nav-icon-btn"
            aria-label="Shopping bag"
            onClick={() => setActiveDrawer('bag')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M5 8h14l-1 13H6z" />
              <path d="M9 8V6a3 3 0 016 0v2" />
            </svg>
            {totalItems > 0 && <span className="bag-count">{totalItems}</span>}
          </button>
        </div>

        <div className="nav-rule rule-l" aria-hidden="true" />
        <div className="nav-rule rule-r" aria-hidden="true" />
      </nav>

      {/* Interactive Drawers / Modals */}
      {activeDrawer === 'bag' && (
        <div className="rold-overlay" onClick={() => setActiveDrawer(null)}>
          <div className="rold-drawer" onClick={(e) => e.stopPropagation()}>
            <div>
              <div className="flex items-center justify-between border-b border-[#2A0F0D]/15 pb-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-[#2A0F0D]/60">
                    Roldbloom Atelier
                  </p>
                  <h2 className="mt-1 font-['Prata'] text-2xl text-[#2A0F0D]">
                    Harvest Selection
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close bag"
                  onClick={() => setActiveDrawer(null)}
                  className="p-2 text-[#2A0F0D] hover:opacity-65 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 space-y-5">
                {CATALOG.map((item) => {
                  const qty = cart[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className="border-b border-[#2A0F0D]/10 pb-5 flex flex-col gap-2"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-['Prata'] text-base text-[#2A0F0D]">{item.name}</h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#2A0F0D]/70">
                            {item.subtitle}
                          </p>
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-[#2A0F0D] whitespace-nowrap">
                          CHF {item.price}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between">
                        <span className="text-xs text-[#2A0F0D]/55">{item.weight}</span>
                        <div className="flex items-center gap-3 border border-[#2A0F0D]/25 rounded-full px-3 py-1">
                          <button
                            type="button"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => adjustQty(item.id, -1)}
                            className="text-[#2A0F0D] hover:opacity-60 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-medium tabular-nums min-w-[14px] text-center">
                            {qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Add ${item.name}`}
                            onClick={() => adjustQty(item.id, 1)}
                            className="text-[#2A0F0D] hover:opacity-60 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-6 border-t border-[#2A0F0D]/15">
              <div className="flex items-center justify-between text-sm mb-4">
                <span className="text-[#2A0F0D]/70">Subtotal ({totalItems} items)</span>
                <span className="font-semibold tabular-nums text-base">CHF {subtotal}</span>
              </div>
              {orderPlaced ? (
                <div className="rounded-lg bg-[#8E2A2C] text-[#F8EDE3] px-4 py-3 text-xs leading-relaxed">
                  Reservation confirmed for chilled dispatch. Your Roldbloom harvest parcel is
                  being tempered in our atelier.
                </div>
              ) : (
                <button
                  type="button"
                  disabled={totalItems === 0}
                  onClick={() => setOrderPlaced(true)}
                  className="w-full h-12 rounded-full bg-[#8E2A2C] text-[#F8EDE3] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#7A2224] disabled:opacity-40 cursor-pointer transition-colors"
                >
                  Reserve Harvest Parcel
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {activeDrawer === 'search' && (
        <div className="rold-overlay" onClick={() => setActiveDrawer(null)}>
          <div className="rold-modal" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#2A0F0D]/15 pb-3">
              <span className="font-['Prata'] text-xl">Explore Roldbloom</span>
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setActiveDrawer(null)}
                className="p-1.5 text-[#2A0F0D] hover:opacity-65 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Jump to a chapter or search notes..."
              autoFocus
              className="mt-4 w-full border border-[#2A0F0D]/25 bg-transparent px-3.5 py-2.5 text-sm text-[#2A0F0D] placeholder:text-[#2A0F0D]/45 focus:outline-none focus:border-[#8E2A2C]"
            />
            <div className="mt-4 divide-y divide-[#2A0F0D]/10">
              {CHAPTERS.filter(
                (ch) =>
                  !searchQuery ||
                  ch.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  ch.desc.toLowerCase().includes(searchQuery.toLowerCase())
              ).map((ch) => (
                <button
                  key={ch.num}
                  type="button"
                  onClick={() => {
                    setActiveDrawer(null);
                    controllerRef.current?.goToSection(ch.num);
                  }}
                  className="w-full py-3 flex items-center justify-between text-left hover:opacity-75 cursor-pointer"
                >
                  <div>
                    <span className="text-xs tabular-nums text-[#8E2A2C] mr-3">
                      0{ch.num}
                    </span>
                    <span className="font-['Prata'] text-base text-[#2A0F0D]">{ch.title}</span>
                    <p className="text-xs text-[#2A0F0D]/60 ml-7 mt-0.5">{ch.desc}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#2A0F0D]/50" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeDrawer === 'chat' && (
        <div className="rold-overlay" onClick={() => setActiveDrawer(null)}>
          <div className="rold-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#2A0F0D]/15 pb-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-[#8E2A2C]">
                  Chocolatier Concierge
                </p>
                <h2 className="mt-1 font-['Prata'] text-2xl">Roldbloom Salon</h2>
              </div>
              <button
                type="button"
                aria-label="Close concierge"
                onClick={() => setActiveDrawer(null)}
                className="p-2 text-[#2A0F0D] hover:opacity-65 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-5 space-y-3">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.from === 'host'
                      ? 'bg-[#F2E8DA] text-[#2A0F0D]'
                      : 'ml-auto bg-[#8E2A2C] text-[#F8EDE3]'
                  }`}
                >
                  {msg.text}
                </div>
              ))}
            </div>

            <form onSubmit={sendChat} className="pt-4 border-t border-[#2A0F0D]/15 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about fruits, nuts, pairings..."
                className="flex-1 rounded-full border border-[#2A0F0D]/25 bg-transparent px-4 py-2.5 text-sm text-[#2A0F0D] placeholder:text-[#2A0F0D]/45 focus:outline-none focus:border-[#8E2A2C]"
              />
              <button
                type="submit"
                className="px-5 rounded-full bg-[#2A0F0D] text-[#F2E8DA] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      {activeDrawer === 'story-note' && (
        <div className="rold-overlay" onClick={() => setActiveDrawer(null)}>
          <div className="rold-modal" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#2A0F0D]/15 pb-3">
              <span className="text-xs uppercase tracking-[0.25em] text-[#8E2A2C] font-medium">
                Roldbloom Tasting Note
              </span>
              <button
                type="button"
                aria-label="Close tasting note"
                onClick={() => setActiveDrawer(null)}
                className="p-1.5 text-[#2A0F0D] hover:opacity-65 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <h2 className="mt-4 font-['Prata'] text-2xl text-[#2A0F0D]">
              Crafted from Whole Harvest
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#2A0F0D]/80">
              Every Roldbloom bar begins as a crisp alpine milk-chocolate shell cast in eight
              squares. Slow-roasted hazelnuts, California almonds, emerald pistachios, pecan
              halves, candied blood orange peel, and sun-dried berries rain into the hollow cavity
              before molten chocolate and dark curls seal the bar shut.
            </p>
            <p className="mt-3 font-['Prata'] text-base text-[#8E2A2C]">
              One bite is a myth.
            </p>
            <div className="mt-6 flex items-center justify-between border-t border-[#2A0F0D]/15 pt-4 text-xs text-[#2A0F0D]/70">
              <span>Talstrasse 42, Zürich · Thu–Sun 11:00–19:00</span>
              <button
                type="button"
                onClick={() => setActiveDrawer('bag')}
                className="font-semibold uppercase tracking-[0.14em] text-[#8E2A2C] hover:underline cursor-pointer"
              >
                Order Bar
              </button>
            </div>
          </div>
        </div>
      )}

      {activeDrawer === 'menu' && (
        <div className="rold-overlay" onClick={() => setActiveDrawer(null)}>
          <div className="rold-drawer rold-drawer-left" onClick={(e) => e.stopPropagation()}>
            <div>
              <div className="flex items-center justify-between border-b border-[#2A0F0D]/15 pb-4">
                <div>
                  <span className="font-['Prata'] text-xl block">ROLDBLOOM</span>
                  <span className="text-[9px] font-medium tracking-[0.3em] uppercase text-[#2A0F0D]/60">
                    FRUITS, NUTS &amp; CACAO
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setActiveDrawer(null)}
                  className="p-2 text-[#2A0F0D] hover:opacity-65 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-6 flex flex-col gap-4 font-['Prata'] text-2xl">
                <button
                  type="button"
                  className="text-left cursor-pointer hover:text-[#8E2A2C]"
                  onClick={() => {
                    setActiveDrawer(null);
                    controllerRef.current?.goToSection(1);
                  }}
                >
                  Home {activeSection === 1 ? '·' : ''}
                </button>
                <button
                  type="button"
                  className="text-left cursor-pointer hover:text-[#8E2A2C]"
                  onClick={() => setActiveDrawer('bag')}
                >
                  Shop
                </button>
                <button
                  type="button"
                  className="text-left cursor-pointer hover:text-[#8E2A2C]"
                  onClick={() => {
                    setActiveDrawer(null);
                    controllerRef.current?.goToSection(2);
                  }}
                >
                  Inside {activeSection === 2 ? '·' : ''}
                </button>
                <button
                  type="button"
                  className="text-left cursor-pointer hover:text-[#8E2A2C]"
                  onClick={() => {
                    setActiveDrawer(null);
                    controllerRef.current?.goToSection(3);
                  }}
                >
                  Cellar {activeSection === 3 ? '·' : ''}
                </button>
                <button
                  type="button"
                  className="text-left cursor-pointer hover:text-[#8E2A2C]"
                  onClick={() => {
                    setActiveDrawer(null);
                    controllerRef.current?.goToSection(4);
                  }}
                >
                  Story {activeSection >= 4 ? '·' : ''}
                </button>
                <button
                  type="button"
                  className="text-left cursor-pointer hover:text-[#8E2A2C]"
                  onClick={() => setActiveDrawer('bag')}
                >
                  Gifts
                </button>
                <button
                  type="button"
                  className="text-left cursor-pointer hover:text-[#8E2A2C]"
                  onClick={() => setActiveDrawer('story-note')}
                >
                  Visit
                </button>
              </div>
            </div>
            <p className="text-xs text-[#2A0F0D]/60">Melt into the moment.</p>
          </div>
        </div>
      )}
    </>
  );
}
