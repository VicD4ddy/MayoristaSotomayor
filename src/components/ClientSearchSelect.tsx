import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Plus, Search, X } from 'lucide-react';
import type { Client } from '../types';

export interface ClientSearchSelectProps {
  clients: Client[];
  selectedClientId: string;
  onSelectClient: (clientId: string) => void;
  onCreateNewClient?: () => void;
  compact?: boolean;
  showRifInTrigger?: boolean;
}

const normalizeText = (value?: string): string =>
  (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const ClientSearchSelect: React.FC<ClientSearchSelectProps> = ({
  clients,
  selectedClientId,
  onSelectClient,
  onCreateNewClient,
  compact = false,
  showRifInTrigger = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const activeClients = useMemo(
    () => clients.filter((c) => !c.isDeleted),
    [clients]
  );

  const selectedClient = useMemo(
    () => activeClients.find((c) => c.id === selectedClientId) || activeClients[0],
    [activeClients, selectedClientId]
  );

  const filteredClients = useMemo(() => {
    const q = normalizeText(query.trim());
    if (!q) return activeClients;
    return activeClients.filter(
      (c) =>
        normalizeText(c.name).includes(q) ||
        normalizeText(c.rif).includes(q) ||
        normalizeText(c.city).includes(q)
    );
  }, [activeClients, query]);

  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 0);

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setQuery('');
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setQuery('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (clientId: string) => {
    onSelectClient(clientId);
    setIsOpen(false);
    setQuery('');
  };

  const handleCreateClick = () => {
    setIsOpen(false);
    setQuery('');
    onCreateNewClient?.();
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`w-full flex items-center justify-between gap-2 rounded-lg border text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C1B]/30 ${
          compact ? 'h-8 px-2.5 text-xs' : 'h-9 px-3 text-xs'
        } ${
          isOpen
            ? 'bg-white dark:bg-[#161F33] border-[#FF5C1B] text-slate-900 dark:text-white shadow-2xs'
            : 'bg-white dark:bg-[#161F33] border-slate-200 dark:border-[#28354D] hover:border-slate-300 dark:hover:border-slate-600 text-slate-800 dark:text-white shadow-2xs'
        }`}
      >
        <span className="truncate font-semibold">
          {selectedClient ? (
            <>
              <span>{selectedClient.name}</span>
              {showRifInTrigger && selectedClient.rif && (
                <span className="ml-1.5 font-mono tabular-nums font-medium text-slate-500 dark:text-slate-400">
                  ({selectedClient.rif})
                </span>
              )}
            </>
          ) : (
            <span className="text-slate-400 font-medium">Seleccionar cliente...</span>
          )}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#FF5C1B]' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className={`absolute left-0 top-full mt-1.5 z-50 rounded-xl border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#0E1422] shadow-lg overflow-hidden ${
            compact ? 'w-[280px] max-w-[calc(100vw-2rem)]' : 'w-full min-w-[260px]'
          }`}
        >
          {/* Mini Buscador Integrado */}
          <div className="p-2 border-b border-slate-100 dark:border-[#1E293B] bg-slate-50/70 dark:bg-[#12192B]">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filteredClients.length > 0) {
                    e.preventDefault();
                    handleSelect(filteredClients[0].id);
                  }
                }}
                placeholder="Buscar por nombre, RIF o ciudad..."
                className="w-full h-8 pl-8 pr-7 rounded-lg border border-slate-200 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#FF5C1B] transition"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    searchInputRef.current?.focus();
                  }}
                  className="absolute right-2 p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  title="Limpiar búsqueda"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Lista Desplazable de Clientes */}
          <div className="max-h-60 overflow-y-auto py-1 divide-y divide-slate-100/70 dark:divide-[#1A2338]">
            {filteredClients.length === 0 ? (
              <div className="px-3 py-5 text-center space-y-2.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No se encontraron clientes para{' '}
                  <strong className="text-slate-700 dark:text-slate-200">"{query}"</strong>
                </p>
                {onCreateNewClient && (
                  <button
                    type="button"
                    onClick={handleCreateClick}
                    className="btn-primary h-8 px-3 mx-auto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nuevo Cliente</span>
                  </button>
                )}
              </div>
            ) : (
              filteredClients.map((c) => {
                const isSelected = selectedClient?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(c.id)}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                      isSelected
                        ? 'bg-slate-100/90 dark:bg-[#161F33] text-slate-900 dark:text-white'
                        : 'hover:bg-slate-50 dark:hover:bg-[#161F33]/60 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold truncate">{c.name}</div>
                      <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        <span className="font-mono tabular-nums font-medium">{c.rif || 'Sin RIF'}</span>
                        {c.city && (
                          <>
                            <span className="text-slate-300 dark:text-slate-600">•</span>
                            <span className="truncate">{c.city}</span>
                          </>
                        )}
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-[#FF5C1B] shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Pie Informativo + Acción Rápida */}
          <div className="px-3 py-2 border-t border-slate-100 dark:border-[#1E293B] bg-slate-50/70 dark:bg-[#12192B] flex items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">
              <strong className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                {filteredClients.length}
              </strong>{' '}
              de{' '}
              <span className="font-mono tabular-nums">{activeClients.length}</span>{' '}
              {activeClients.length === 1 ? 'cliente' : 'clientes'}
            </span>
            {onCreateNewClient && (
              <button
                type="button"
                onClick={handleCreateClick}
                className="inline-flex items-center gap-1 font-semibold text-[#FF5C1B] hover:underline cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Nuevo Cliente</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientSearchSelect;
