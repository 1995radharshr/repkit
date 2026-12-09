# RepKit exercise -> photo from the public-domain free-exercise-db (github.com/yuhonas/free-exercise-db).
# value: dataset name, or (name, [frames]) to use only some frames. Missing = no close match, so no photo.
M={'bench':'Barbell Bench Press - Medium Grip','inclinebench':'Barbell Incline Bench Press - Medium Grip','dbbench':'Dumbbell Bench Press','incdb':'Incline Dumbbell Press',
'declinebench':'Decline Barbell Bench Press','machinepress':'Machine Bench Press','fly':'Cable Crossover','dbfly':'Dumbbell Flyes','pecdeck':'Butterfly','pushup':'Pushups',
'inclinepushup':'Incline Push-Up','dip':'Dips - Chest Version','chesthold':'Isometric Chest Squeezes','pushuphold':('Pushups',[1]),
'dead':'Barbell Deadlift','rackpull':'Rack Pulls','pullup':'Pullups','row':'Bent Over Barbell Row','tbarrow':'T-Bar Row with Handle','chestrow':'Lying T-Bar Row',
'dbrow':'One-Arm Dumbbell Row','latpd':'Wide-Grip Lat Pulldown','cablerow':'Seated Cable Rows','invrow':'Inverted Row','sapd':'Straight-Arm Pulldown',
'backext':'Hyperextensions (Back Extensions)','superman':'Superman','ohp':'Standing Military Press','dbpress':'Seated Dumbbell Press','arnold':'Arnold Dumbbell Press',
'lat':'Side Lateral Raise','cablelat':'Cable Seated Lateral Raise','frontraise':'Front Plate Raise','reardelt':'Reverse Flyes','facepull':'Face Pull',
'uprightrow':'Upright Barbell Row','shrug':'Dumbbell Shrug','lathold':('Side Lateral Raise',[1]),'ohhold':('Dumbbell Shoulder Press',[1]),
'curl':'Dumbbell Bicep Curl','bbcurl':'Barbell Curl','hammer':'Hammer Curls','preacher':'Preacher Curl','inclinecurl':'Incline Dumbbell Curl',
'cablecurl':'Standing Biceps Cable Curl','concentration':'Concentration Curls','chinup':'Chin-Up','flexhang':('Chin-Up',[1]),'curlhold':('Dumbbell Bicep Curl',[0]),
'pushdown':'Triceps Pushdown','skull':'EZ-Bar Skullcrusher','ohext':'Cable Rope Overhead Triceps Extension','kickback':'Tricep Dumbbell Kickback',
'cgbench':'Close-Grip Barbell Bench Press','diamond':'Push-Ups - Close Triceps Position','benchdip':'Bench Dips','dipthold':('Dips - Triceps Version',[0]),
'wristcurl':'Seated Dumbbell Palms-Up Wrist Curl','revwrist':'Seated Dumbbell Palms-Down Wrist Curl','revcurl':'Reverse Barbell Curl',
'hang':('Pullups',[0]),'farmer':"Farmer's Walk",'pinch':'Plate Pinch',
'squat':'Barbell Squat','front':'Front Barbell Squat','goblet':'Goblet Squat','hack':'Hack Squat','legpress':'Leg Press','split':'Split Squat with Dumbbells',
'lunge':'Bodyweight Walking Lunge','revlunge':'Dumbbell Rear Lunge','stepup':'Dumbbell Step Ups','legext':'Leg Extensions','squatbw':'Bodyweight Squat',
'splithold':('Split Squats',[1]),'rdl':'Romanian Deadlift','goodmorning':'Good Morning','legcurl':'Lying Leg Curls','seatedcurl':'Seated Leg Curl',
'nordic':'Natural Glute Ham Raise','hipthrust':'Barbell Hip Thrust','gbridge':'Barbell Glute Bridge','sumo':'Sumo Deadlift','gkick':'One-Legged Cable Kickback',
'abduction':'Thigh Abductor','bridge':('Barbell Glute Bridge',[1]),'calf':'Standing Calf Raises','seatedcalf':'Seated Calf Raise','singlecalf':'Calf Raise On A Dumbbell',
'calfhold':('Standing Calf Raises',[1]),'cablecrunch':'Cable Crunch','crunch':'Crunches','legraise':'Hanging Leg Raise','abwheel':'Ab Roller','deadbug':'Dead Bug',
'russian':'Russian Twist','pallof':'Pallof Press','plank':'Plank','splank':'Side Bridge'}

from data_more import E_MORE
M.update({r[0]:r[14] for r in E_MORE})

from data_machines import E_MACH
M.update({r[0]:r[14] for r in E_MACH if r[14]})
