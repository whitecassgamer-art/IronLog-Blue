import type { Exercise, MuscleGroup } from '../types/workout';

export const MUSCLE_GROUPS: MuscleGroup[] = [
  {
    id: 'chest',
    order: 1,
    nameTh: 'อก',
    nameEn: 'Chest',
    shortTh: 'อก',
  },
  {
    id: 'back',
    order: 2,
    nameTh: 'หลัง',
    nameEn: 'Back',
    shortTh: 'หลัง',
  },
  {
    id: 'front_side_delts',
    order: 3,
    nameTh: 'ไหล่หน้าและไหล่ข้าง',
    nameEn: 'Front & Side Delts',
    shortTh: 'ไหล่หน้า/ข้าง',
  },
  {
    id: 'rear_delts',
    order: 4,
    nameTh: 'ไหล่หลัง',
    nameEn: 'Rear Delts',
    shortTh: 'ไหล่หลัง',
  },
  {
    id: 'biceps',
    order: 5,
    nameTh: 'หน้าแขน / ไบเซปส์',
    nameEn: 'Biceps',
    shortTh: 'หน้าแขน',
  },
  {
    id: 'triceps',
    order: 6,
    nameTh: 'หลังแขน / ไตรเซปส์',
    nameEn: 'Triceps',
    shortTh: 'หลังแขน',
  },
  {
    id: 'quads',
    order: 7,
    nameTh: 'ต้นขาด้านหน้า / ควอดริเซปส์',
    nameEn: 'Quads',
    shortTh: 'ต้นขาหน้า',
  },
  {
    id: 'hamstrings_glutes',
    order: 8,
    nameTh: 'ต้นขาด้านหลังและสะโพก / แฮมสตริงและกลูตส์',
    nameEn: 'Hamstrings & Glutes',
    shortTh: 'ต้นขาหลัง/สะโพก',
  },
  {
    id: 'calves',
    order: 9,
    nameTh: 'น่อง',
    nameEn: 'Calves',
    shortTh: 'น่อง',
  },
  {
    id: 'abs_core',
    order: 10,
    nameTh: 'หน้าท้องและแกนกลางลำตัว',
    nameEn: 'Abs & Core',
    shortTh: 'หน้าท้อง',
  },
  {
    id: 'neck_jaw',
    order: 11,
    nameTh: 'คาง / ใต้คางและลำคอ',
    nameEn: 'Neck & Jaw/Submental',
    shortTh: 'ลำคอ/ใต้คาง',
    isTargetedAccessory: true,
    accessoryNote: 'ท่าบริหารเฉพาะจุด / เสริมความแข็งแรงลำคอและใต้คาง',
  },
  {
    id: 'jawline_facial',
    order: 12,
    nameTh: 'คางสองชั้น / ใบหน้าและกราม',
    nameEn: 'Jawline & Facial/Platysma Exercises',
    shortTh: 'กราม/ใบหน้า',
    isTargetedAccessory: true,
    accessoryNote: 'ท่าบริหารเฉพาะจุดนอกเหนือจากเวทหลัก',
  },
  {
    id: 'forearms_wrists',
    order: 13,
    nameTh: 'ปลายแขนและข้อมือ',
    nameEn: 'Forearms & Wrists',
    shortTh: 'ปลายแขน',
  },
];

export const DEFAULT_EXERCISES: Exercise[] = [
  // 1. Chest
  { id: 'chest-bench-press', muscleGroupId: 'chest', name: 'Barbell Bench Press' },
  { id: 'chest-incline-db-press', muscleGroupId: 'chest', name: 'Incline Dumbbell Press' },
  { id: 'chest-fly-pec-deck', muscleGroupId: 'chest', name: 'Dumbbell Fly / Pec Deck' },
  { id: 'chest-decline-press', muscleGroupId: 'chest', name: 'Decline Press' },
  { id: 'chest-dips', muscleGroupId: 'chest', name: 'Chest Dips' },

  // 2. Back
  { id: 'back-deadlift', muscleGroupId: 'back', name: 'Deadlift' },
  { id: 'back-lat-pulldown', muscleGroupId: 'back', name: 'Lat Pulldown' },
  { id: 'back-barbell-tbar-row', muscleGroupId: 'back', name: 'Barbell / T-Bar Row' },
  { id: 'back-seated-cable-row', muscleGroupId: 'back', name: 'Seated Cable Row' },
  { id: 'back-single-arm-db-row', muscleGroupId: 'back', name: 'Single-Arm Dumbbell Row' },
  { id: 'back-pullups', muscleGroupId: 'back', name: 'Pull-ups / Assisted Pull-ups' },

  // 3. Front & Side Delts
  { id: 'delts-ohp', muscleGroupId: 'front_side_delts', name: 'Overhead Barbell Press' },
  { id: 'delts-seated-db-press', muscleGroupId: 'front_side_delts', name: 'Seated Dumbbell Shoulder Press' },
  { id: 'delts-db-lateral-raise', muscleGroupId: 'front_side_delts', name: 'Dumbbell Lateral Raise' },
  { id: 'delts-cable-lateral-raise', muscleGroupId: 'front_side_delts', name: 'Cable Lateral Raise' },

  // 4. Rear Delts
  { id: 'rear-reverse-pec-deck', muscleGroupId: 'rear_delts', name: 'Reverse Pec Deck / Rear Delt Fly' },
  { id: 'rear-face-pull', muscleGroupId: 'rear_delts', name: 'Face Pull' },
  { id: 'rear-bent-over-raise', muscleGroupId: 'rear_delts', name: 'Bent-Over Rear Delt Raise' },

  // 5. Biceps
  { id: 'biceps-barbell-curl', muscleGroupId: 'biceps', name: 'Barbell Curl' },
  { id: 'biceps-db-curl', muscleGroupId: 'biceps', name: 'Dumbbell Bicep Curl' },
  { id: 'biceps-hammer-curl', muscleGroupId: 'biceps', name: 'Hammer Curl' },
  { id: 'biceps-preacher-curl', muscleGroupId: 'biceps', name: 'Preacher Curl' },
  { id: 'biceps-cable-curl', muscleGroupId: 'biceps', name: 'Cable Curl' },

  // 6. Triceps
  { id: 'triceps-rope-pushdown', muscleGroupId: 'triceps', name: 'Tricep Rope Pushdown' },
  { id: 'triceps-overhead-ext', muscleGroupId: 'triceps', name: 'Overhead Tricep Extension' },
  { id: 'triceps-skullcrusher', muscleGroupId: 'triceps', name: 'Skullcrusher' },
  { id: 'triceps-close-grip-bench', muscleGroupId: 'triceps', name: 'Close-Grip Bench Press' },
  { id: 'triceps-dips', muscleGroupId: 'triceps', name: 'Dips' },

  // 7. Quads
  { id: 'quads-back-squat', muscleGroupId: 'quads', name: 'Barbell Back Squat' },
  { id: 'quads-leg-press', muscleGroupId: 'quads', name: 'Leg Press' },
  { id: 'quads-hack-squat', muscleGroupId: 'quads', name: 'Hack Squat' },
  { id: 'quads-leg-extension', muscleGroupId: 'quads', name: 'Leg Extension' },
  { id: 'quads-bulgarian-split-squat', muscleGroupId: 'quads', name: 'Bulgarian Split Squat' },

  // 8. Hamstrings & Glutes
  { id: 'ham-rdl', muscleGroupId: 'hamstrings_glutes', name: 'Romanian Deadlift (RDL)' },
  { id: 'ham-leg-curl', muscleGroupId: 'hamstrings_glutes', name: 'Lying / Seated Leg Curl' },
  { id: 'ham-hip-thrust', muscleGroupId: 'hamstrings_glutes', name: 'Hip Thrust' },
  { id: 'ham-glute-kickback', muscleGroupId: 'hamstrings_glutes', name: 'Glute Kickback' },

  // 9. Calves
  { id: 'calves-standing-raise', muscleGroupId: 'calves', name: 'Standing Calf Raise' },
  { id: 'calves-seated-raise', muscleGroupId: 'calves', name: 'Seated Calf Raise' },

  // 10. Abs & Core
  { id: 'abs-cable-crunch', muscleGroupId: 'abs_core', name: 'Cable Crunch' },
  { id: 'abs-hanging-leg-raise', muscleGroupId: 'abs_core', name: 'Hanging Leg Raise' },
  { id: 'abs-ab-wheel', muscleGroupId: 'abs_core', name: 'Ab Wheel Rollout' },
  { id: 'abs-plank', muscleGroupId: 'abs_core', name: 'Plank (Weighted/Time)' },

  // 11. Neck & Jaw/Submental
  {
    id: 'neck-flexion-extension',
    muscleGroupId: 'neck_jaw',
    name: 'Neck Flexion/Extension (Harness/Plate)',
    isTargetedAccessory: true,
    accessoryNote: 'ท่าบริหารเฉพาะจุด / เสริม',
  },
  {
    id: 'neck-chin-tucks',
    muscleGroupId: 'neck_jaw',
    name: 'Chin Tucks / Jaw Resistance Exercise',
    isTargetedAccessory: true,
    accessoryNote: 'ท่าบริหารเฉพาะจุด / เสริม',
  },

  // 12. Jawline & Facial/Platysma Exercises
  {
    id: 'jawline-mewing-stretch',
    muscleGroupId: 'jawline_facial',
    name: 'Jaw Resistance / Mewing & Neck Stretch',
    isTargetedAccessory: true,
    accessoryNote: 'ท่าบริหารเฉพาะจุดนอกเหนือจากเวทหลัก',
  },

  // 13. Forearms & Wrists
  { id: 'forearms-wrist-curl', muscleGroupId: 'forearms_wrists', name: 'Wrist Curl' },
  { id: 'forearms-reverse-wrist-curl', muscleGroupId: 'forearms_wrists', name: 'Reverse Wrist Curl' },
  { id: 'forearms-farmers-walk', muscleGroupId: 'forearms_wrists', name: "Farmer's Walk / Dead Hang" },
];

export function getMuscleGroupById(id: string): MuscleGroup | undefined {
  return MUSCLE_GROUPS.find((group) => group.id === id);
}
