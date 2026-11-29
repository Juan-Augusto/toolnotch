"use client";

import React, { useState, useCallback, useId, useEffect } from "react";
import {
  Copy,
  Check,
  RefreshCw,
  Building2,
  List,
  Loader2,
  AlertTriangle,
  FileText,
  Code2,
} from "lucide-react";
import AppButton from "@/components/ui/AppButton";
import { AppSwitch } from "@/components/ui/form/AppSwitch";
import { AppSelect } from "@/components/ui/form/AppSelect";
import { AppCard } from "@/components/ui";
import {
  generateSingleCnpj,
  generateMultipleCnpjs,
  generateCompanyFromApi,
  generateMultipleCompaniesFromApi,
  fetchCompanyFromApi,
  formatCnpj,
  unformatCnpj,
  UF_CNPJ_LIST,
  type CompanyDetailsWithQsa,
} from "@/lib/dev/cnpj";
import {
  DEFAULT_INITIAL_COMPANY,
  buildPlaceholderCompany,
  companyToText,
  getCnpjLabels,
} from "@/lib/dev/cnpjView";
import AppCnpjSearchBar from "./cnpj/AppCnpjSearchBar";
import AppCnpjFields from "./cnpj/AppCnpjFields";
import AppCnpjBulkList from "./cnpj/AppCnpjBulkList";
import AppCnpjValidator from "./cnpj/AppCnpjValidator";

interface AppCnpjGeneratorProps {
  locale?: string;
}

export default function AppCnpjGenerator({ locale = "pt" }: AppCnpjGeneratorProps) {
  const [selectedUf, setSelectedUf] = useState("ALL");
  const [formatted, setFormatted] = useState(true);
  const [includeCompanyData, setIncludeCompanyData] = useState(true);
  const [quantity, setQuantity] = useState<number>(1);
  const [company, setCompany] = useState<CompanyDetailsWithQsa>(DEFAULT_INITIAL_COMPANY);
  const [bulkList, setBulkList] = useState<CompanyDetailsWithQsa[]>([]);
  const [bulkCnpjOnly, setBulkCnpjOnly] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatorError, setGeneratorError] = useState<string | null>(null);

  // Search state
  const [cnpjQuery, setCnpjQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const formattedSwitchId = useId();
  const companyDataSwitchId = useId();
  const ufSelectId = useId();
  const quantitySelectId = useId();

  const isPt = locale === "pt";
  const isEs = locale === "es";

  const handleGenerate = useCallback(async () => {
    setIsGenerating(true);
    setGeneratorError(null);
    try {
      if (includeCompanyData) {
        if (quantity === 1) {
          const newCompany = await generateCompanyFromApi({ uf: selectedUf, formatted });
          setCompany(newCompany);
          setBulkList([]);
          setBulkCnpjOnly([]);
        } else {
          const list = await generateMultipleCompaniesFromApi(quantity, {
            uf: selectedUf,
            formatted,
          });
          setBulkList(list);
          setBulkCnpjOnly([]);
          setCompany(list[0]);
        }
      } else {
        if (quantity === 1) {
          const single = generateSingleCnpj({ formatted });
          const simpleComp = buildPlaceholderCompany(single);
          setCompany(simpleComp);
          setBulkList([]);
          setBulkCnpjOnly([]);
        } else {
          const list = generateMultipleCnpjs(quantity, { formatted });
          setBulkCnpjOnly(list);
          setBulkList([]);
        }
      }
    } catch {
      // Fallback
    } finally {
      setIsGenerating(false);
    }
  }, [selectedUf, formatted, includeCompanyData, quantity]);

  useEffect(() => {
    handleGenerate();
  }, [handleGenerate]);

  const handleSearchCnpj = async (targetCnpj?: string) => {
    const raw = targetCnpj !== undefined ? targetCnpj : cnpjQuery;
    const clean = unformatCnpj(raw);
    if (clean.length !== 14) {
      setGeneratorError(
        isPt
          ? "Digite um CNPJ válido com 14 dígitos (ex: 18.236.120/0001-58)."
          : "Enter a valid 14-digit CNPJ (e.g. 18.236.120/0001-58)."
      );
      return;
    }
    setIsGenerating(true);
    setIsSearching(true);
    setGeneratorError(null);
    try {
      const result = await fetchCompanyFromApi(clean);
      if (!formatted) {
        result.cnpj = result.cnpjUnformatted;
      }
      setQuantity(1);
      setCompany(result);
      setBulkList([]);
      setBulkCnpjOnly([]);
      setCnpjQuery(result.cnpj);
      if (result.endereco?.uf && result.endereco.uf !== "-") {
        setSelectedUf(result.endereco.uf);
      }
    } catch (err) {
      const formattedCnpj = formatted ? formatCnpj(clean) : clean;
      const notFoundCompany = buildPlaceholderCompany(formattedCnpj, { withComplemento: true });
      setQuantity(1);
      setCompany(notFoundCompany);
      setBulkList([]);
      setBulkCnpjOnly([]);
      setCnpjQuery(formattedCnpj);

      setGeneratorError(
        err instanceof Error
          ? err.message
          : isPt
            ? "CNPJ não encontrado na base de dados da Receita Federal."
            : "CNPJ not found in the Federal Revenue database."
      );
    } finally {
      setIsGenerating(false);
      setIsSearching(false);
    }
  };

  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Fallback
    }
  };

  const copyCompanyAsJson = (data: CompanyDetailsWithQsa) => {
    const jsonStr = JSON.stringify(data, null, 2);
    copyToClipboard(jsonStr, "company-json");
  };

  const copyCompanyAsText = (data: CompanyDetailsWithQsa) => {
    copyToClipboard(companyToText(data), "company-text");
  };

  const copyAllBulk = async () => {
    let text = "";
    if (bulkCnpjOnly.length > 0) {
      text = bulkCnpjOnly.join("\n");
    } else {
      text = bulkList.map((c) => `${c.cnpj} - ${c.razaoSocial}`).join("\n");
    }
    await copyToClipboard(text, "all-bulk");
  };

  const labels = getCnpjLabels(locale, quantity);

  const ufOptions = UF_CNPJ_LIST.map((item) => ({
    value: item.uf,
    label: item.name,
  }));

  const isBulkMode = quantity > 1;

  return (
    <div className="w-full space-y-6">
      <AppCard border cornerAccents className="p-5 sm:p-7 bg-tertiary">
        {/* Direct CNPJ Search Bar */}
        <AppCnpjSearchBar
          isPt={isPt}
          isEs={isEs}
          query={cnpjQuery}
          onQueryChange={setCnpjQuery}
          onSearch={handleSearchCnpj}
          busy={isGenerating}
          searching={isSearching}
          searchBtn={labels.searchBtn}
          placeholder={labels.searchPlaceholder}
        />

        {/* Generator Controls Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-5 border-b border-border/70 items-end">
          <div>
            <label
              htmlFor={ufSelectId}
              className="block text-xs font-semibold uppercase font-mono text-foreground mb-2"
            >
              {labels.ufLabel}
            </label>
            <AppSelect
              id={ufSelectId}
              size="sm"
              variant="background"
              className="font-mono text-xs sm:text-sm !bg-background !h-9 !py-1.5"
              value={selectedUf}
              options={ufOptions}
              onChange={(val) => setSelectedUf(val)}
            />
          </div>

          <div>
            <label
              htmlFor={quantitySelectId}
              className="block text-xs font-semibold uppercase font-mono text-foreground mb-2"
            >
              {labels.quantityLabel}
            </label>
            <AppSelect
              id={quantitySelectId}
              size="sm"
              variant="background"
              searchable={false}
              className="font-mono text-xs sm:text-sm !bg-background !h-9 !py-1.5"
              value={String(quantity)}
              options={[
                { value: "1", label: isPt ? "1 CNPJ" : "1 CNPJ" },
                { value: "5", label: "5 CNPJs" },
                { value: "10", label: "10 CNPJs" },
                { value: "20", label: "20 CNPJs" },
              ]}
              onChange={(val) => setQuantity(Number(val))}
            />
          </div>

          <div className="flex flex-col justify-end">
            <div className="flex items-center gap-2.5 py-1 min-h-[36px]">
              <div className="shrink-0 flex items-center">
                <AppSwitch
                  id={formattedSwitchId}
                  checked={formatted}
                  onChange={(checked) => setFormatted(checked)}
                />
              </div>
              <label
                htmlFor={formattedSwitchId}
                className="text-xs font-mono font-medium text-foreground cursor-pointer select-none leading-snug break-words"
              >
                {labels.formatLabel}
              </label>
            </div>
          </div>

          <div className="flex flex-col justify-end">
            <div className="flex items-center gap-2.5 py-1 min-h-[36px]">
              <div className="shrink-0 flex items-center">
                <AppSwitch
                  id={companyDataSwitchId}
                  checked={includeCompanyData}
                  onChange={(checked) => setIncludeCompanyData(checked)}
                />
              </div>
              <label
                htmlFor={companyDataSwitchId}
                className="text-xs font-mono font-medium text-foreground cursor-pointer select-none leading-snug break-words"
              >
                {labels.companyDataLabel}
              </label>
            </div>
          </div>
        </div>

        {/* Error Fallback Banner */}
        {generatorError && (
          <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 rounded-[2px] text-xs font-mono flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
            <span>{generatorError}</span>
          </div>
        )}

        {!isBulkMode ? (
          <div className="pt-6 space-y-5">
            {/* Header / Company preview */}
            <div className="p-4 sm:p-5 bg-background border border-border rounded-[2px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              {isGenerating ? (
                <div className="space-y-2 w-full max-w-md animate-pulse">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />
                    <span className="text-xs font-mono text-primary font-semibold uppercase">Consultando Receita Federal...</span>
                  </div>
                  <div className="h-6 w-3/4 bg-border/60 rounded-[2px]" />
                  <div className="h-4 w-1/2 bg-border/40 rounded-[2px]" />
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-2 text-primary font-mono text-xs uppercase font-semibold mb-1">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>CNPJ: {company.cnpj}</span>
                  </div>
                  <div className="text-base sm:text-lg md:text-xl font-mono font-semibold text-foreground tracking-wide select-all">
                    {company.razaoSocial && company.razaoSocial !== "-" && company.razaoSocial !== "--"
                      ? company.razaoSocial
                      : company.cnpj}
                  </div>
                  {company.nomeFantasia && company.nomeFantasia !== "-" && company.nomeFantasia !== "--" && (
                    <div className="text-sm text-label font-mono mt-1">
                      {company.nomeFantasia} • Situação {company.situacaoCadastral} • {company.endereco.cidade}/{company.endereco.uf}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto shrink-0">
                <AppButton
                  color="tertiary"
                  small
                  onClick={() => copyToClipboard(company.cnpj, "cnpj-main")}
                  disabled={isGenerating}
                  className="!bg-background text-xs font-mono font-normal !py-1.5 !px-3"
                  icon={
                    copiedKey === "cnpj-main" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )
                  }
                  iconPosition="left"
                >
                  {copiedKey === "cnpj-main" ? labels.copied : labels.copy}
                </AppButton>

                {includeCompanyData && company.razaoSocial !== "-" && company.razaoSocial !== "--" && (
                  <>
                    <AppButton
                      color="tertiary"
                      small
                      onClick={() => copyCompanyAsText(company)}
                      disabled={isGenerating}
                      className="!bg-background text-xs font-mono font-normal !py-1.5 !px-3"
                      icon={
                        copiedKey === "company-text" ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <FileText className="w-3.5 h-3.5" />
                        )
                      }
                      iconPosition="left"
                    >
                      {copiedKey === "company-text" ? labels.copied : labels.copyFull}
                    </AppButton>

                    <AppButton
                      color="tertiary"
                      small
                      onClick={() => copyCompanyAsJson(company)}
                      disabled={isGenerating}
                      className="!bg-background text-xs font-mono font-normal !py-1.5 !px-3"
                      icon={
                        copiedKey === "company-json" ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Code2 className="w-3.5 h-3.5" />
                        )
                      }
                      iconPosition="left"
                    >
                      {copiedKey === "company-json" ? labels.copied : labels.copyJson}
                    </AppButton>
                  </>
                )}
              </div>
            </div>

            {/* Individual Breakdown fields */}
            {includeCompanyData && (
              <AppCnpjFields
                company={company}
                isGenerating={isGenerating}
                copiedKey={copiedKey}
                onCopy={copyToClipboard}
              />
            )}

            <div className="pt-2 flex justify-center">
              <AppButton
                color="primary"
                disabled={isGenerating}
                onClick={handleGenerate}
                className="gap-2 text-xs sm:text-sm font-semibold font-mono uppercase !py-2.5 !px-5"
              >
                {isGenerating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                <span>{labels.generateBtn}</span>
              </AppButton>
            </div>
          </div>
        ) : (
          /* Bulk Mode View */
          <div className="pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase font-mono text-foreground flex items-center gap-1.5">
                <List className="w-3.5 h-3.5 text-primary" />
                {quantity} CNPJs Gerados
              </span>
              <div className="flex gap-2">
                <AppButton
                  color="tertiary"
                  small
                  onClick={copyAllBulk}
                  className="gap-1.5 text-xs font-mono font-normal !bg-background !py-1.5 !px-3"
                  disabled={isGenerating || (bulkList.length === 0 && bulkCnpjOnly.length === 0)}
                >
                  {copiedKey === "all-bulk" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{labels.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{labels.copyAll}</span>
                    </>
                  )}
                </AppButton>
                <AppButton
                  color="primary"
                  small
                  disabled={isGenerating}
                  onClick={handleGenerate}
                  className="gap-1.5 text-xs sm:text-sm font-mono font-semibold !py-2 !px-4"
                >
                  {isGenerating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>{labels.generateBulkBtn}</span>
                </AppButton>
              </div>
            </div>

            <AppCnpjBulkList
              isGenerating={isGenerating}
              quantity={quantity}
              bulkCnpjOnly={bulkCnpjOnly}
              bulkList={bulkList}
              company={company}
              copiedKey={copiedKey}
              copyLabel={labels.copy}
              onCopy={copyToClipboard}
            />
          </div>
        )}
      </AppCard>

      <AppCnpjValidator
        title={labels.validateTitle}
        placeholder={labels.validatePlaceholder}
        validLabel={labels.valid}
        invalidLabel={labels.invalid}
      />
    </div>
  );
}
