'use client'

import { useState, useCallback, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Separator } from '@/components/ui/separator'
import { ChevronDown, Loader2, Download, RefreshCw, DollarSign, BarChart3, Zap, Database, Bot, Link2 } from 'lucide-react'

// Agent IDs
const ARCHITECTURE_DESIGNER_MANAGER_ID = '695abf18a45696ac999e18e0'
const PROBLEM_ANALYZER_AGENT_ID = '695abf02c2dad05ba69ac4fb'
const COST_CALCULATOR_AGENT_ID = '695abf0dc2dad05ba69ac4fc'

// TypeScript Interfaces
interface CostBreakdownItem {
  category: string
  amount: number
  description: string
}

interface ArchitectureComponent {
  name: string
  type: 'agent' | 'kb' | 'tool' | 'rai'
  count: number
  details?: string
}

interface AgentResponse {
  status: 'success' | 'error'
  result: {
    total_value?: number
    total_cost?: number
    monthly_cost?: number
    yearly_cost?: number
    breakdown?: CostBreakdownItem[]
    architecture?: ArchitectureComponent[]
    analysis?: string
    findings?: Array<{
      title: string
      description: string
      severity: 'low' | 'medium' | 'high'
    }>
    summary?: string
    recommendations?: string[]
  }
  metadata?: {
    agent_name: string
    timestamp: string
  }
}

interface CalculatorState {
  problem: string
  sessionsPerMonth: number
  queriesPerSession: number
  modelTier: string
  loading: boolean
  error: string | null
  response: AgentResponse | null
}

// Architecture Visualization Component
function ArchitectureVisualization({ components }: { components: ArchitectureComponent[] }) {
  if (!components || components.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <p className="text-gray-500 text-sm">Architecture will appear here</p>
      </div>
    )
  }

  const iconMap: Record<string, typeof Bot> = {
    agent: Bot,
    kb: Database,
    tool: Zap,
    rai: Link2
  }

  return (
    <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg p-6 min-h-64 flex flex-col">
      <h3 className="font-semibold text-sm text-gray-700 mb-4">Architecture Overview</h3>
      <div className="flex-1 flex flex-wrap gap-3 content-start">
        {components.map((comp, idx) => {
          const Icon = iconMap[comp.type] || Bot
          return (
            <div key={idx} className="flex items-center gap-2">
              <div className="bg-white rounded-lg border border-purple-200 p-3 shadow-sm">
                <div className="flex flex-col items-center gap-1">
                  <Icon className="h-5 w-5 text-purple-600" />
                  <div className="text-center">
                    <p className="text-xs font-medium text-gray-700">{comp.name}</p>
                    <p className="text-xs text-gray-500">x{comp.count}</p>
                  </div>
                </div>
              </div>
              {idx < components.length - 1 && (
                <Link2 className="h-4 w-4 text-gray-300 -mx-1" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Cost Breakdown Table Component
function CostBreakdownTable({
  breakdown,
  monthlyTotal,
  yearlyTotal
}: {
  breakdown: CostBreakdownItem[]
  monthlyTotal: number
  yearlyTotal: number
}) {
  if (!breakdown || breakdown.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 bg-gray-50 rounded-lg">
        <p className="text-gray-500 text-sm">Cost breakdown will appear here</p>
      </div>
    )
  }

  const creationCosts = breakdown.filter(item =>
    item.category.toLowerCase().includes('creation') ||
    item.category.toLowerCase().includes('kb') ||
    item.category.toLowerCase().includes('agent')
  )
  const retrievalCosts = breakdown.filter(item =>
    item.category.toLowerCase().includes('retrieval') ||
    item.category.toLowerCase().includes('api') ||
    item.category.toLowerCase().includes('model')
  )

  return (
    <div className="space-y-4">
      {creationCosts.length > 0 && (
        <Collapsible defaultOpen className="border rounded-lg">
          <CollapsibleTrigger className="flex w-full items-center justify-between p-4 hover:bg-gray-50">
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-sm text-gray-900">Creation Costs (One-time)</h4>
            </div>
            <ChevronDown className="h-4 w-4 text-gray-500" />
          </CollapsibleTrigger>
          <CollapsibleContent className="border-t">
            <Table>
              <TableBody>
                {creationCosts.map((item, idx) => (
                  <TableRow key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <TableCell className="text-sm font-medium text-gray-900">{item.category}</TableCell>
                    <TableCell className="text-xs text-gray-600">{item.description}</TableCell>
                    <TableCell className="text-right text-sm font-semibold text-purple-600">
                      ${item.amount.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CollapsibleContent>
        </Collapsible>
      )}

      {retrievalCosts.length > 0 && (
        <Collapsible defaultOpen className="border rounded-lg">
          <CollapsibleTrigger className="flex w-full items-center justify-between p-4 hover:bg-gray-50">
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-sm text-gray-900">Operational Costs (Monthly)</h4>
            </div>
            <ChevronDown className="h-4 w-4 text-gray-500" />
          </CollapsibleTrigger>
          <CollapsibleContent className="border-t">
            <Table>
              <TableBody>
                {retrievalCosts.map((item, idx) => (
                  <TableRow key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <TableCell className="text-sm font-medium text-gray-900">{item.category}</TableCell>
                    <TableCell className="text-xs text-gray-600">{item.description}</TableCell>
                    <TableCell className="text-right text-sm font-semibold text-purple-600">
                      ${item.amount.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CollapsibleContent>
        </Collapsible>
      )}

      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 border border-purple-200">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-600 mb-1">Monthly Cost</p>
            <p className="text-2xl font-bold text-purple-600">${monthlyTotal.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-600 mb-1">Yearly Cost</p>
            <p className="text-2xl font-bold text-purple-600">${yearlyTotal.toFixed(2)}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Main Calculator Component
function CalculatorPanel({ state, setState }: { state: CalculatorState; setState: (state: CalculatorState) => void }) {
  const charCount = state.problem.length

  const handleCalculate = useCallback(async () => {
    if (!state.problem.trim()) {
      setState({ ...state, error: 'Please describe your problem statement' })
      return
    }

    setState({ ...state, loading: true, error: null })

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: ARCHITECTURE_DESIGNER_MANAGER_ID,
          message: JSON.stringify({
            problem_statement: state.problem,
            sessions_per_month: state.sessionsPerMonth,
            queries_per_session: state.queriesPerSession,
            model_tier: state.modelTier,
            request_type: 'architecture_and_cost_analysis'
          })
        })
      })

      const data = await res.json()

      if (data.success && data.response) {
        const agentResponse = data.response as AgentResponse
        setState({
          ...state,
          loading: false,
          response: agentResponse,
          error: null
        })
      } else {
        setState({
          ...state,
          loading: false,
          error: data.error || 'Failed to calculate estimate'
        })
      }
    } catch (err) {
      setState({
        ...state,
        loading: false,
        error: 'Network error. Please try again.'
      })
    }
  }, [state, setState])

  const handleReset = useCallback(() => {
    setState({
      problem: '',
      sessionsPerMonth: 500,
      queriesPerSession: 10,
      modelTier: 'GPT-5-Mini',
      loading: false,
      error: null,
      response: null
    })
  }, [setState])

  const downloadPDF = useCallback(() => {
    if (!state.response?.result) return

    let content = 'LYZR CREDIT COST CALCULATOR ESTIMATE\n'
    content += '=====================================\n\n'
    content += `Problem Statement:\n${state.problem}\n\n`
    content += `Usage Assumptions:\n`
    content += `- Sessions per month: ${state.sessionsPerMonth}\n`
    content += `- Queries per session: ${state.queriesPerSession}\n`
    content += `- Model tier: ${state.modelTier}\n\n`

    if (state.response.result.breakdown) {
      content += `Cost Breakdown:\n`
      state.response.result.breakdown.forEach(item => {
        content += `- ${item.category}: $${item.amount.toFixed(2)}\n`
      })
      content += `\n`
    }

    const monthlyTotal = state.response.result.monthly_cost || 0
    const yearlyTotal = state.response.result.yearly_cost || 0
    content += `Monthly Total: $${monthlyTotal.toFixed(2)}\n`
    content += `Yearly Total: $${yearlyTotal.toFixed(2)}\n`

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `lyzr-estimate-${Date.now()}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }, [state])

  return (
    <div className="space-y-6">
      {/* Problem Statement */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-600" />
            Problem Statement
          </CardTitle>
          <CardDescription>Describe your application or use case</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Textarea
            value={state.problem}
            onChange={(e) => {
              const text = e.target.value.slice(0, 500)
              setState({ ...state, problem: text })
            }}
            placeholder="Describe your app idea... e.g., 'AI assistant that answers questions from company documents and sends follow-up emails'"
            className="min-h-24 resize-none"
          />
          <div className="flex justify-between items-center text-xs text-gray-500">
            <span>{charCount} / 500 characters</span>
          </div>
        </CardContent>
      </Card>

      {/* Usage Assumptions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Zap className="h-5 w-5 text-purple-600" />
            Usage Assumptions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Sessions per month */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-900">
              Sessions per Month: <span className="text-purple-600 font-semibold">{state.sessionsPerMonth}</span>
            </Label>
            <Slider
              value={[state.sessionsPerMonth]}
              onValueChange={(value) => setState({ ...state, sessionsPerMonth: value[0] })}
              min={100}
              max={10000}
              step={100}
              className="w-full"
            />
            <p className="text-xs text-gray-500">Range: 100 - 10,000</p>
          </div>

          {/* Queries per session */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-900">
              Queries per Session: <span className="text-purple-600 font-semibold">{state.queriesPerSession}</span>
            </Label>
            <Slider
              value={[state.queriesPerSession]}
              onValueChange={(value) => setState({ ...state, queriesPerSession: value[0] })}
              min={1}
              max={50}
              step={1}
              className="w-full"
            />
            <p className="text-xs text-gray-500">Range: 1 - 50</p>
          </div>

          {/* Model tier */}
          <div className="space-y-2">
            <Label htmlFor="model-select" className="text-sm font-medium text-gray-900">
              Model Preference
            </Label>
            <Select value={state.modelTier} onValueChange={(value) => setState({ ...state, modelTier: value })}>
              <SelectTrigger id="model-select" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="GPT-5">GPT-5</SelectItem>
                <SelectItem value="GPT-5-Mini">GPT-5-Mini</SelectItem>
                <SelectItem value="GPT-5-Nano">GPT-5-Nano</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {state.error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-800">{state.error}</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button
          onClick={handleCalculate}
          disabled={state.loading || !state.problem.trim()}
          className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
        >
          {state.loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Calculating...
            </>
          ) : (
            <>
              <DollarSign className="h-4 w-4 mr-2" />
              Calculate Estimate
            </>
          )}
        </Button>
        <Button
          onClick={handleReset}
          variant="outline"
          className="flex-1"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          New Estimate
        </Button>
      </div>

      {/* Export Button */}
      {state.response?.result && (
        <Button
          onClick={downloadPDF}
          variant="outline"
          className="w-full"
        >
          <Download className="h-4 w-4 mr-2" />
          Export Estimate
        </Button>
      )}
    </div>
  )
}

// Main Page
export default function HomePage() {
  const [state, setState] = useState<CalculatorState>({
    problem: '',
    sessionsPerMonth: 500,
    queriesPerSession: 10,
    modelTier: 'GPT-5-Mini',
    loading: false,
    error: null,
    response: null
  })

  // Sample architecture components
  const sampleArchitecture: ArchitectureComponent[] = useMemo(() => {
    if (state.response?.result?.architecture) {
      return state.response.result.architecture
    }
    return [
      { name: 'Primary Agent', type: 'agent', count: 1 },
      { name: 'Knowledge Base', type: 'kb', count: 1 },
      { name: 'API Tools', type: 'tool', count: 2 }
    ]
  }, [state.response])

  // Sample breakdown
  const sampleBreakdown: CostBreakdownItem[] = useMemo(() => {
    if (state.response?.result?.breakdown) {
      return state.response.result.breakdown
    }
    return [
      { category: 'Agent Creation', amount: 50, description: 'One-time setup' },
      { category: 'KB Retrieval', amount: 25, description: 'Per month' },
      { category: 'Model Tokens (GPT-5-Mini)', amount: 15, description: 'Per month' }
    ]
  }, [state.response])

  const monthlyTotal = useMemo(() => {
    if (state.response?.result?.monthly_cost) return state.response.result.monthly_cost
    return state.response?.result?.breakdown
      ?.filter(item => !item.category.toLowerCase().includes('creation'))
      .reduce((sum, item) => sum + item.amount, 0) || 40
  }, [state.response])

  const yearlyTotal = monthlyTotal * 12

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-2 rounded-lg">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Lyzr Credit Cost Calculator</h1>
          </div>
          <p className="text-gray-600 text-sm">Design your AI architecture and estimate platform costs</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Calculator */}
          <div>
            <CalculatorPanel state={state} setState={setState} />
          </div>

          {/* Right Panel - Results */}
          <div className="space-y-6">
            {/* Architecture Visualization */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Bot className="h-5 w-5 text-purple-600" />
                  Architecture Design
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ArchitectureVisualization components={sampleArchitecture} />
              </CardContent>
            </Card>

            {/* Cost Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                  Cost Breakdown
                </CardTitle>
                <CardDescription>Detailed cost analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <CostBreakdownTable
                  breakdown={sampleBreakdown}
                  monthlyTotal={monthlyTotal}
                  yearlyTotal={yearlyTotal}
                />
              </CardContent>
            </Card>

            {/* Additional Info */}
            {state.response?.result?.recommendations && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Zap className="h-5 w-5 text-purple-600" />
                    Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {state.response.result.recommendations.map((rec, idx) => (
                      <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                        <span className="text-purple-600 font-bold mt-0.5">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center">
          <p className="text-sm text-gray-600">
            Powered by Lyzr AI • Real-time cost estimation and architecture planning
          </p>
        </div>
      </div>
    </div>
  )
}
