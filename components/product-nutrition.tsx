import { Progress } from "@/components/ui/progress"

interface NutritionInfo {
  calories: number
  fat: number
  carbs: number
  protein: number
  salt: number
}

export default function ProductNutrition({ nutritionInfo }: { nutritionInfo: NutritionInfo }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 border rounded-lg">
          <h3 className="font-medium mb-2">Calories</h3>
          <p className="text-2xl font-bold">{nutritionInfo.calories} kcal</p>
          <p className="text-xs text-muted-foreground">per 100g</p>
        </div>

        <div className="p-4 border rounded-lg">
          <h3 className="font-medium mb-2">Macronutrients</h3>
          <div className="flex justify-between text-sm">
            <span>Fat: {nutritionInfo.fat}g</span>
            <span>Carbs: {nutritionInfo.carbs}g</span>
            <span>Protein: {nutritionInfo.protein}g</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium">Fat</span>
            <span className="text-sm font-medium">{nutritionInfo.fat}g</span>
          </div>
          <Progress value={nutritionInfo.fat} className="h-2" />
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium">Carbohydrates</span>
            <span className="text-sm font-medium">{nutritionInfo.carbs}g</span>
          </div>
          <Progress value={nutritionInfo.carbs} className="h-2" />
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium">Protein</span>
            <span className="text-sm font-medium">{nutritionInfo.protein}g</span>
          </div>
          <Progress value={nutritionInfo.protein} className="h-2" />
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium">Salt</span>
            <span className="text-sm font-medium">{nutritionInfo.salt}g</span>
          </div>
          <Progress value={nutritionInfo.salt * 100} className="h-2" />
        </div>
      </div>

      <div className="text-sm text-muted-foreground mt-4">
        <p>* Percentage of Reference Intake of an average adult (8400kJ / 2000kcal)</p>
      </div>
    </div>
  )
}
