export type Field = {
    id: string
    value: string
  }

  
export type ScraperTemplate = {
    id: string
    name: string
    isSelected: boolean
    manualMode: boolean
    fields: Field[]
    outputType: string
    saveDestination: string | null
  }
  