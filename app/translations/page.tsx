"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Download, Search, Globe } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"

// Sample translation data
const languages = [
  { code: "en", name: "English", flag: "🇺🇸", completionPercentage: 100 },
  { code: "es", name: "Spanish", flag: "🇪🇸", completionPercentage: 95 },
  { code: "ka", name: "Georgian", flag: "🇬🇪", completionPercentage: 90 },
  { code: "fr", name: "French", flag: "🇫🇷", completionPercentage: 75, inProgress: true },
  { code: "de", name: "German", flag: "🇩🇪", completionPercentage: 70, inProgress: true },
  { code: "it", name: "Italian", flag: "🇮🇹", completionPercentage: 65, inProgress: true },
  { code: "pt", name: "Portuguese", flag: "🇵🇹", completionPercentage: 60, inProgress: true },
  { code: "ru", name: "Russian", flag: "🇷🇺", completionPercentage: 55, inProgress: true },
]

// Sample translation keys
const translationSections = [
  {
    name: "Common",
    keys: [
      { key: "common.app_name", en: "Wisely", es: "Wisely", ka: "Wisely" },
      { key: "common.loading", en: "Loading...", es: "Cargando...", ka: "იტვირთება..." },
      { key: "common.error", en: "An error occurred", es: "Se produjo un error", ka: "შეცდომა მოხდა" },
      { key: "common.save", en: "Save", es: "Guardar", ka: "შენახვა" },
      { key: "common.cancel", en: "Cancel", es: "Cancelar", ka: "გაუქმება" },
    ],
  },
  {
    name: "Authentication",
    keys: [
      { key: "auth.login", en: "Login", es: "Iniciar sesión", ka: "შესვლა" },
      { key: "auth.register", en: "Register", es: "Registrarse", ka: "რეგისტრაცია" },
      { key: "auth.logout", en: "Logout", es: "Cerrar sesión", ka: "გასვლა" },
      { key: "auth.email", en: "Email", es: "Correo electrónico", ka: "ელ-ფოსტა" },
      { key: "auth.password", en: "Password", es: "Contraseña", ka: "პაროლი" },
    ],
  },
  {
    name: "Search",
    keys: [
      { key: "search.label", en: "Search", es: "Buscar", ka: "ძიება" },
      {
        key: "search.placeholder",
        en: "Search for products...",
        es: "Buscar productos...",
        ka: "მოძებნეთ პროდუქტები...",
      },
      {
        key: "search.no_results",
        en: "No results found",
        es: "No se encontraron resultados",
        ka: "შედეგები ვერ მოიძებნა",
      },
      { key: "search.filters", en: "Filters", es: "Filtros", ka: "ფილტრები" },
      { key: "search.sort_by", en: "Sort By", es: "Ordenar por", ka: "დალაგება" },
    ],
  },
]

export default function TranslationsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedLanguage, setSelectedLanguage] = useState("en")
  const { toast } = useToast()

  const filteredSections = translationSections
    .map((section) => ({
      ...section,
      keys: section.keys.filter(
        (key) =>
          key.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
          key.en.toLowerCase().includes(searchQuery.toLowerCase()) ||
          key.es.toLowerCase().includes(searchQuery.toLowerCase()) ||
          key.ka.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    }))
    .filter((section) => section.keys.length > 0)

  const handleDownload = (language: string) => {
    // In a real app, this would download the translation file
    toast({
      title: "Download started",
      description: `Downloading ${language} translation file...`,
    })
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/sitemap" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to sitemap
      </Link>

      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Translation Files</h1>
            <p className="text-muted-foreground">Access and manage platform translation files</p>
          </div>
          <Button className="bg-green-600 hover:bg-green-700">
            <Globe className="mr-2 h-4 w-4" />
            Contribute Translations
          </Button>
        </div>

        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Available Languages</CardTitle>
              <CardDescription>Download translation files or view translation status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {languages.map((language) => (
                  <div key={language.code} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center">
                      <span className="text-2xl mr-3">{language.flag}</span>
                      <div>
                        <p className="font-medium">{language.name}</p>
                        <div className="flex items-center">
                          <div className="w-24 h-2 bg-gray-200 rounded-full mr-2">
                            <div
                              className="h-full bg-green-600 rounded-full"
                              style={{ width: `${language.completionPercentage}%` }}
                            ></div>
                          </div>
                          <span className="text-xs text-muted-foreground">{language.completionPercentage}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center">
                      {language.inProgress && (
                        <Badge variant="outline" className="mr-2 bg-yellow-50 text-yellow-700 border-yellow-200">
                          In Progress
                        </Badge>
                      )}
                      <Button variant="outline" size="sm" onClick={() => handleDownload(language.name)}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Translation Explorer</CardTitle>
              <CardDescription>Browse and search translation keys</CardDescription>
              <div className="relative mt-4">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search translation keys..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="en" onValueChange={setSelectedLanguage}>
                <TabsList className="mb-4">
                  <TabsTrigger value="en">🇺🇸 English</TabsTrigger>
                  <TabsTrigger value="es">🇪🇸 Spanish</TabsTrigger>
                  <TabsTrigger value="ka">🇬🇪 Georgian</TabsTrigger>
                </TabsList>

                <TabsContent value={selectedLanguage}>
                  {filteredSections.length > 0 ? (
                    <div className="space-y-6">
                      {filteredSections.map((section) => (
                        <div key={section.name}>
                          <h3 className="font-medium mb-3">{section.name}</h3>
                          <div className="border rounded-lg overflow-hidden">
                            <table className="w-full">
                              <thead>
                                <tr className="bg-muted/50">
                                  <th className="text-left p-3 font-medium">Key</th>
                                  <th className="text-left p-3 font-medium">Translation</th>
                                </tr>
                              </thead>
                              <tbody>
                                {section.keys.map((item, index) => (
                                  <tr key={item.key} className={index % 2 === 0 ? "bg-white" : "bg-muted/20"}>
                                    <td className="p-3 font-mono text-sm">{item.key}</td>
                                    <td className="p-3">{item[selectedLanguage as keyof typeof item]}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">No translation keys found matching your search.</p>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
