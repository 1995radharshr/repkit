# Single source of truth for RepKit's exercise library and movement patterns.
# Writes data.json, used by the app and by the voice recorder (phrases.py).
import json
# Movement patterns: phases in the order you do them: [cue, seconds, m = moving | h = hold].
# The rep counts when the last moving phase ends (back at the start position).
PAT={
 'squat':[['Down',3,'m'],['Hold',1,'h'],['Drive up',1,'m']],
 'squatq':[['Down',2,'m'],['Drive up',1,'m']],
 'lpress':[['Lower',3,'m'],['Hold',1,'h'],['Press',1,'m']],
 'split':[['Down',3,'m'],['Hold',1,'h'],['Drive up',1,'m']],
 'lunge':[['Step and lower',2,'m'],['Hold',1,'h'],['Drive up',1,'m']],
 'rlunge':[['Step back',2,'m'],['Hold',1,'h'],['Drive up',1,'m']],
 'stepup':[['Step up',1,'m'],['Stand tall',1,'h'],['Lower',2,'m']],
 'bench':[['Lower',3,'m'],['Hold',1,'h'],['Press',1,'m']],
 'pushup':[['Lower',2,'m'],['Hold',1,'h'],['Push',1,'m']],
 'dip':[['Lower',3,'m'],['Hold',1,'h'],['Press up',1,'m']],
 'ohp':[['Press',1,'m'],['Lockout',1,'h'],['Lower',2,'m']],
 'hinge':[['Hinge back',3,'m'],['Hold',1,'h'],['Stand tall',1,'m']],
 'dead':[['Pull',1,'m'],['Lockout',1,'h'],['Lower',2,'m'],['Reset',1,'h']],
 'bext':[['Lower',2,'m'],['Hold',1,'h'],['Raise',1,'m'],['Squeeze',1,'h']],
 'pull':[['Pull',1,'m'],['Squeeze',1,'h'],['Lower',3,'m']],
 'row':[['Row',1,'m'],['Squeeze',1,'h'],['Lower',2,'m']],
 'cable':[['Pull',1,'m'],['Squeeze',1,'h'],['Release',2,'m']],
 'crow':[['Row',1,'m'],['Squeeze',1,'h'],['Release',2,'m']],
 'curl':[['Curl',1,'m'],['Squeeze',1,'h'],['Lower',3,'m']],
 'wrist':[['Curl',1,'m'],['Squeeze',1,'h'],['Lower',2,'m']],
 'raise':[['Raise',1,'m'],['Hold',1,'h'],['Lower',2,'m']],
 'rfly':[['Raise',1,'m'],['Squeeze',1,'h'],['Lower',2,'m']],
 'shrug':[['Shrug',1,'m'],['Hold',2,'h'],['Lower',2,'m']],
 'calf':[['Rise',1,'m'],['Hold',1,'h'],['Lower',2,'m'],['Stretch',1,'h']],
 'tib':[['Toes up',1,'m'],['Hold',1,'h'],['Lower',2,'m']],
 'pushd':[['Push down',1,'m'],['Squeeze',1,'h'],['Return',2,'m']],
 'ext':[['Extend',1,'m'],['Squeeze',1,'h'],['Lower',2,'m']],
 'skull':[['Lower',3,'m'],['Extend',1,'m']],
 'ohe':[['Lower',3,'m'],['Hold',1,'h'],['Extend',1,'m']],
 'fly':[['Hug in',1,'m'],['Squeeze',1,'h'],['Open',2,'m']],
 'dbfly':[['Open',3,'m'],['Stretch',1,'h'],['Hug in',1,'m']],
 'thrust':[['Drive up',1,'m'],['Squeeze',2,'h'],['Lower',2,'m']],
 'gkick':[['Kick back',1,'m'],['Squeeze',1,'h'],['Return',2,'m']],
 'abd':[['Push out',1,'m'],['Squeeze',1,'h'],['Return',2,'m']],
 'crunch':[['Crunch',1,'m'],['Squeeze',1,'h'],['Return',2,'m']],
 'roll':[['Roll out',3,'m'],['Hold',1,'h'],['Pull back',1,'m']],
 'dbug':[['Reach',2,'m'],['Hold',1,'h'],['Return',1,'m']],
 'twist':[['Twist',1,'m'],['Return',1,'m']],
 'pallof':[['Press out',1,'m'],['Hold',2,'h'],['Return',1,'m']],
 'nordic':[['Lower slowly',4,'m'],['Catch',1,'h'],['Push back',1,'m']],
}
# id, name, kind, part, main, also, equipment, rest class, pattern|hold secs, default, form steps, sides, level(1-3), two short spoken tips
E=[
# Chest
['bench','Bench press','reps','Chest','Pectorals','Front delts, triceps','Barbell','big','bench',8,'Pin shoulder blades back and down|Lower the bar to mid-chest|Press up and slightly back to lockout','',2,'Shoulder blades tight.|Drive your feet.'],
['inclinebench','Incline bench press','reps','Chest','Upper pectorals','Front delts, triceps','Barbell, incline bench','big','bench',8,'Bench at about 30°|Lower to the upper chest|Press straight up over your shoulders','',2,'Touch high on the chest.|Press it up.'],
['dbbench','Dumbbell bench press','reps','Chest','Pectorals','Front delts, triceps','Dumbbells, bench','mid','bench',10,'Dumbbells over your chest, palms forward|Lower to chest level with elbows at 45°|Press up and slightly together','',1,'Control the stretch.|Press together.'],
['incdb','Incline dumbbell press','reps','Chest','Upper pectorals','Front delts, triceps','Dumbbells, bench','mid','bench',10,'Set the bench at 30–45°|Elbows about 45° from your body|Press until arms are straight over your chest','',1,'Elbows at forty-five.|Control the stretch.'],
['declinebench','Decline bench press','reps','Chest','Lower pectorals','Triceps','Barbell, decline bench','big','bench',8,'Hook your feet securely|Lower to the lower chest|Press up to lockout','',2,'Stay tight on the bench.|Press it up.'],
['machinepress','Machine chest press','reps','Chest','Pectorals','Front delts, triceps','Machine','mid','bench',12,'Handles at mid-chest height|Press out without locking hard|Return slowly to a stretch','',1,'Shoulders back.|Slow on the return.'],
['fly','Cable fly','reps','Chest','Pectorals','Front delts','Cable','small','fly',12,'Soft bend in the elbows, keep it fixed|Hug a wide tree in an arc|Squeeze the chest before opening','',1,'Soft elbows.|Squeeze the chest.'],
['dbfly','Dumbbell fly','reps','Chest','Pectorals','Front delts','Dumbbells, bench','small','dbfly',12,'Start with arms over your chest|Open wide with a soft elbow bend|Hug back up to the top','',2,'Feel the stretch.|Hug it in.'],
['pecdeck','Pec deck','reps','Chest','Pectorals','Front delts','Machine','small','fly',12,'Elbows level with your shoulders|Bring the pads together|Open slowly to a stretch','',1,'Squeeze hard.|Control the way back.'],
['pushup','Push-up','bw','Chest','Pectorals','Triceps, core','Bodyweight','mid','pushup',12,'Body in one straight line|Chest to a fist above the floor|Push the floor away','',1,'Body in a straight line.|Push the floor away.'],
['inclinepushup','Incline push-up','bw','Chest','Pectorals','Triceps','Bench or box','small','pushup',15,'Hands on a bench, body straight|Lower your chest to the edge|Push back to straight arms','',1,'Stay straight.|Push it away.'],
['dip','Dip','bw','Chest','Lower pectorals, triceps','Front delts','Dip bars','mid','dip',8,'Lean slightly forward for chest|Lower until shoulders are just below elbows|Press back to straight arms','',2,'Lean slightly forward.|Full lockout.'],
['chesthold','Plate squeeze hold','hold','Chest','Pectorals','Front delts','Weight plates','hold',20,20,'Press two plates together at chest height|Push arms out while squeezing hard|Breathe slowly, keep the squeeze','',1,'Squeeze harder.|Breathe slowly.'],
['pushuphold','Low push-up hold','hold','Chest','Pectorals, triceps','Core','Bodyweight','hold',20,20,'Lower halfway into a push-up|Hold with elbows at 45°|Keep your body in one line','',2,'Stay low.|Brace your core.'],
# Back
['dead','Deadlift','reps','Back','Spinal erectors, glutes','Hamstrings, lats, grip','Barbell','big','dead',5,'Bar over mid-foot, flat back|Push the floor away, bar stays close|Lock hips out, lower, then reset before the next pull','',3,'Push the floor away.|Keep the bar close.'],
['rackpull','Rack pull','reps','Back','Upper back, erectors','Glutes, grip','Barbell, rack','big','dead',5,'Bar just below the knees|Drive hips through to lock out|Lower under control to the pins','',2,'Chest up.|Lock it out.'],
['pullup','Pull-up','bw','Back','Lats','Biceps, rear delts','Pull-up bar','big','pull',6,'Start from a full hang|Pull elbows down to your ribs|Chin over the bar, lower slowly','',2,'Elbows to your ribs.|Full hang at the bottom.'],
['row','Barbell row','reps','Back','Lats, mid-back','Biceps, rear delts','Barbell','big','row',8,'Hinge to about 45°, flat back|Row the bar to your belly button|Lower to a full stretch','',2,'Flat back.|Pull to your belly button.'],
['tbarrow','T-bar row','reps','Back','Mid-back, lats','Biceps, rear delts','T-bar or landmine','big','row',8,'Chest over the bar, flat back|Row the handles to your chest|Lower to a full stretch','',2,'Chest up.|Squeeze your back.'],
['chestrow','Chest-supported row','reps','Back','Mid-back','Rear delts, biceps','Dumbbells, incline bench','mid','row',10,'Chest on an incline bench|Row elbows past your ribs|Lower until arms are straight','',1,'Chest on the pad.|Squeeze your shoulder blades.'],
['dbrow','One-arm dumbbell row','reps','Back','Lats','Rear delts, biceps','Dumbbell, bench','mid','row',10,'Hand and knee on the bench|Pull the dumbbell to your hip|Lower to a full stretch, then switch arms','each',1,'Pull to your hip.|Don\'t twist.'],
['latpd','Lat pulldown','reps','Back','Lats','Biceps','Cable machine','mid','cable',10,'Thighs locked under the pad|Pull the bar to your upper chest|Let it rise until arms are straight','',1,'Chest up.|Drive your elbows down.'],
['cablerow','Seated cable row','reps','Back','Mid-back, lats','Biceps','Cable machine','mid','crow',12,'Sit tall, slight knee bend|Pull the handle to your stomach|Reach forward to stretch','',1,'Sit tall.|Squeeze your shoulder blades.'],
['invrow','Inverted row','bw','Back','Mid-back, lats','Biceps, core','Bar or rings','mid','pull',10,'Hang under a bar, body straight|Pull your chest to the bar|Lower to straight arms','',1,'Body straight.|Chest to the bar.'],
['sapd','Straight-arm pulldown','reps','Back','Lats','Triceps long head, core','Cable machine','small','pushd',12,'Arms straight, slight hinge|Sweep the bar down to your thighs|Let it rise to eye level','',2,'Arms straight.|Feel your lats.'],
['backext','Back extension','bw','Back','Spinal erectors','Glutes, hamstrings','Roman chair','small','bext',12,'Hips on the pad, body straight|Lower with a flat back|Raise to a straight line, squeeze','',1,'Flat back.|Squeeze your glutes.'],
['superman','Superman hold','hold','Back','Spinal erectors','Glutes, rear delts','Bodyweight','hold',20,20,'Lie face down, arms overhead|Lift arms, chest and legs together|Look at the floor, keep the neck long','',1,'Long neck.|Reach long.'],
# Shoulders
['ohp','Overhead press','reps','Shoulders','Front and side delts','Triceps, upper chest','Barbell','big','ohp',6,'Bar on front shoulders, glutes tight|Press straight up, head through at the top|Lower back to the collarbone','',2,'Squeeze your glutes.|Head through at the top.'],
['dbpress','Seated dumbbell press','reps','Shoulders','Front and side delts','Triceps','Dumbbells, bench','mid','ohp',10,'Sit tall, back supported|Press up until arms are straight|Lower to ear level','',1,'Sit tall.|Press it up.'],
['arnold','Arnold press','reps','Shoulders','Front and side delts','Triceps','Dumbbells','mid','ohp',10,'Start palms facing you at chin height|Rotate and press overhead|Reverse the turn on the way down','',2,'Rotate as you press.|Control the turn.'],
['lat','Lateral raise','reps','Shoulders','Side delts','Upper traps','Dumbbells','small','raise',15,'Slight lean forward, soft elbows|Raise to shoulder height, lead with elbows|Lower slowly, no swinging','',1,'Lead with your elbows.|No swinging.'],
['cablelat','Cable lateral raise','reps','Shoulders','Side delts','Upper traps','Cable','small','raise',15,'Cable from the low pulley, across your body|Raise to shoulder height|Lower slowly, one arm then the other','each',2,'Smooth and steady.|Shoulder height.'],
['frontraise','Front raise','reps','Shoulders','Front delts','Upper chest','Dumbbells or plate','small','raise',12,'Arms straight, soft elbows|Raise to eye level|Lower under control','',1,'No swinging.|Eye level.'],
['reardelt','Reverse fly','reps','Shoulders','Rear delts','Mid-back','Dumbbells','small','rfly',15,'Hinge forward, flat back|Raise arms out wide|Squeeze, then lower slowly','',1,'Arms wide.|Squeeze your rear delts.'],
['facepull','Face pull','reps','Shoulders','Rear delts','Mid-back, rotator cuff','Cable, rope','small','cable',15,'Rope at face height|Pull to your eyes, hands apart|Squeeze shoulder blades together','',1,'Pull to your eyes.|Hands apart.'],
['uprightrow','Upright row','reps','Shoulders','Side delts, traps','Biceps','Barbell or cable','small','raise',12,'Hands about shoulder width|Raise elbows to shoulder height|Lower slowly','',2,'Elbows lead.|Stop at shoulder height.'],
['shrug','Dumbbell shrug','reps','Shoulders','Upper traps','Grip','Dumbbells','small','shrug',12,'Arms straight, stand tall|Shrug shoulders up toward ears|Hold, then lower fully','',1,'Straight up to your ears.|Hold at the top.'],
['pikepushup','Pike push-up','bw','Shoulders','Front delts','Triceps, upper chest','Bodyweight','mid','pushup',8,'Hips high in an upside-down V|Lower your head between your hands|Push back up','',2,'Hips high.|Head between your hands.'],
['lathold','Lateral raise hold','hold','Shoulders','Side delts','Upper traps','Dumbbells','hold',20,20,'Raise light dumbbells to shoulder height|Hold arms out wide|Keep shoulders down','',1,'Arms level.|Shoulders down.'],
['ohhold','Overhead hold','hold','Shoulders','Shoulders, upper back','Core, triceps','Plate or dumbbell','hold',30,30,'Press a weight overhead|Lock arms, ribs down|Hold steady','',2,'Arms locked.|Ribs down.'],
# Biceps
['curl','Dumbbell curl','reps','Biceps','Biceps','Forearms','Dumbbells','small','curl',10,'Elbows pinned at your sides|Curl up, turning palms to the ceiling|Lower all the way, slowly','',1,'Elbows pinned.|No swinging.'],
['bbcurl','Barbell curl','reps','Biceps','Biceps','Forearms','Barbell or EZ bar','small','curl',10,'Hands shoulder width, elbows at sides|Curl to chest height|Lower to straight arms','',1,'Stand tall.|No swinging.'],
['hammer','Hammer curl','reps','Biceps','Brachialis, biceps','Forearms','Dumbbells','small','curl',10,'Palms face each other throughout|Curl without swinging|Control the way down','',1,'Elbows pinned.|Control the way down.'],
['preacher','Preacher curl','reps','Biceps','Biceps','Forearms','EZ bar, preacher bench','small','curl',10,'Armpits snug on the pad|Curl up without lifting off|Lower to almost straight','',2,'Stay on the pad.|Slow on the way down.'],
['inclinecurl','Incline dumbbell curl','reps','Biceps','Biceps (long head)','Forearms','Dumbbells, incline bench','small','curl',10,'Lie back, arms hanging straight|Curl without moving your elbows|Lower to a full stretch','',2,'Elbows back.|Full stretch.'],
['cablecurl','Cable curl','reps','Biceps','Biceps','Forearms','Cable','small','curl',12,'Stand tall, elbows at sides|Curl the bar to your chest|Lower slowly','',1,'Elbows still.|Squeeze at the top.'],
['concentration','Concentration curl','reps','Biceps','Biceps','Forearms','Dumbbell','small','curl',10,'Elbow braced on your inner thigh|Curl up toward your shoulder|Lower fully, then switch arms','each',1,'Brace the elbow.|Squeeze at the top.'],
['chinup','Chin-up','bw','Biceps','Biceps, lats','Mid-back','Pull-up bar','mid','pull',6,'Palms facing you, shoulder width|Pull chest toward the bar|Lower to straight arms','',2,'Chest to the bar.|All the way down.'],
['flexhang','Flexed-arm hang','hold','Biceps','Biceps, lats','Grip, mid-back','Pull-up bar','hold',15,15,'Jump or step up to chin over bar|Hold there, elbows tight|Lower slowly when you lose it','',2,'Chin over the bar.|Elbows tight.'],
['curlhold','Curl hold at 90°','hold','Biceps','Biceps','Forearms','Dumbbells','hold',30,30,'Curl to a right angle at the elbow|Hold still, elbows at your sides|Keep your wrists straight','',1,'Elbows at ninety.|Stay still.'],
# Triceps
['pushdown','Triceps pushdown','reps','Triceps','Triceps','Forearms','Cable machine','small','pushd',12,'Elbows pinned to your sides|Push down until arms lock straight|Let it rise to 90°, no further','',1,'Elbows at your sides.|Lock it out.'],
['skull','Skull crusher','reps','Triceps','Triceps (long head)','Forearms','EZ bar, bench','small','skull',10,'Arms vertical over your chest|Bend only the elbows, bar to forehead|Extend back to straight','',2,'Only the elbows move.|Control it down.'],
['ohext','Overhead triceps extension','reps','Triceps','Triceps (long head)','Core','Dumbbell or cable','small','ohe',12,'Weight overhead, elbows pointing up|Lower behind your head|Extend to straight arms','',1,'Elbows in.|Full stretch.'],
['kickback','Triceps kickback','reps','Triceps','Triceps','Rear delts','Dumbbell','small','ext',12,'Hinge forward, upper arm by your side|Extend the arm straight back|Lower to 90°, then switch arms','each',1,'Upper arm still.|Lock it out.'],
['cgbench','Close-grip bench press','reps','Triceps','Triceps','Chest, front delts','Barbell','mid','bench',8,'Hands shoulder width|Elbows tucked close|Touch lower chest, press up','',2,'Elbows tucked.|Press it up.'],
['diamond','Diamond push-up','bw','Triceps','Triceps','Chest','Bodyweight','mid','pushup',10,'Hands together under your chest|Lower with elbows close|Press back up','',2,'Elbows close.|Push it up.'],
['benchdip','Bench dip','bw','Triceps','Triceps','Front delts','Bench','small','dip',12,'Hands on a bench behind you|Lower until elbows reach 90°|Press back to straight','',1,'Hips close to the bench.|Press it up.'],
['dipthold','Dip top hold','hold','Triceps','Triceps','Shoulders, core','Dip bars','hold',20,20,'Press up to straight arms on the bars|Shoulders down, chest proud|Hold steady','',1,'Arms locked.|Shoulders down.'],
# Forearms
['wristcurl','Wrist curl','reps','Forearms','Forearm flexors','Grip','Dumbbells','small','wrist',15,'Forearms on thighs, palms up|Curl wrists up|Let the weight roll down to fingertips','',1,'Full range.|Squeeze at the top.'],
['revwrist','Reverse wrist curl','reps','Forearms','Forearm extensors','Grip','Dumbbells','small','wrist',15,'Forearms on thighs, palms down|Lift the back of the hand|Lower slowly','',1,'Small and slow.|Full range.'],
['revcurl','Reverse curl','reps','Forearms','Brachioradialis','Biceps','EZ bar','small','curl',12,'Overhand grip, elbows at sides|Curl up|Lower slowly','',1,'Wrists straight.|Elbows pinned.'],
['hang','Dead hang','hold','Forearms','Grip, forearms','Lats, shoulders','Pull-up bar','hold',30,30,'Full grip, thumbs around the bar|Shoulders slightly engaged, not shrugged|Breathe and hold','',1,'Breathe.|Keep the grip.'],
['farmer','Farmer hold','hold','Forearms','Grip, forearms','Traps, core','Heavy dumbbells','hold',40,40,'Pick up heavy weights at your sides|Stand tall, shoulders back|Squeeze the handles','',1,'Stand tall.|Crush the handles.'],
['pinch','Plate pinch hold','hold','Forearms','Grip (fingers, thumb)','Forearms','Weight plates','hold',30,30,'Pinch two smooth plates together|Hold at your side|Keep the plates level','',2,'Pinch hard.|Keep them level.'],
# Quads
['squat','Back squat','reps','Quads','Quads, glutes','Adductors, core','Barbell, rack','big','squat',6,'Brace your core, bar on upper back|Sit down between your heels to parallel or below|Drive up through mid-foot','',2,'Chest up.|Knees out.'],
['front','Front squat','reps','Quads','Quads','Glutes, upper back','Barbell, rack','big','squat',6,'Elbows high, bar on front shoulders|Stay upright as you descend|Drive straight up','',3,'Elbows high.|Stay upright.'],
['goblet','Goblet squat','reps','Quads','Quads, glutes','Core','Dumbbell or kettlebell','mid','squat',10,'Hold the weight at your chest|Sit down between your heels|Drive up, elbows inside knees','',1,'Chest up.|Sit between your heels.'],
['hack','Hack squat','reps','Quads','Quads','Glutes','Machine','big','squat',10,'Back flat on the pad|Lower until thighs are parallel|Press through your whole foot','',2,'Back on the pad.|Drive up.'],
['legpress','Leg press','reps','Quads','Quads, glutes','Hamstrings','Machine','big','lpress',10,'Feet shoulder width on the plate|Lower until knees near 90°|Press without slamming the knees straight','',1,'Knees in line with your toes.|Don\'t lock the knees.'],
['split','Bulgarian split squat','reps','Quads','Quads, glutes','Adductors','Dumbbells, bench','mid','split',8,'Rear foot on the bench|Drop the back knee straight down|Finish one leg, then switch','each',2,'Drop the back knee.|Push through the front heel.'],
['lunge','Walking lunge','bw','Quads','Quads, glutes','Hamstrings, calves','Bodyweight','mid','lunge',10,'Long step forward|Back knee toward the floor|Drive up and step through, alternating legs','alt',1,'Long step.|Stay tall.'],
['revlunge','Reverse lunge','bw','Quads','Quads, glutes','Hamstrings','Bodyweight or dumbbells','mid','rlunge',10,'Stand tall, step back|Lower the back knee toward the floor|Drive through the front foot, alternate legs','alt',1,'Step back long.|Front heel down.'],
['stepup','Step-up','reps','Quads','Quads, glutes','Calves','Box, dumbbells','mid','stepup',10,'Whole foot on the box|Drive up to standing|Lower slowly, finish one leg then switch','each',1,'Drive through the heel.|Stand tall.'],
['legext','Leg extension','reps','Quads','Quads','Hip flexors','Machine','small','ext',12,'Knee lined up with the machine pivot|Kick up to straight|Squeeze, then lower slowly','',1,'Squeeze at the top.|Lower slowly.'],
['squatbw','Air squat','bw','Quads','Quads, glutes','Core','Bodyweight','small','squatq',20,'Arms forward for balance|Hips back and down|Stand tall at the top','',1,'Hips back.|Stand tall.'],
['wallsit','Wall sit','hold','Quads','Quads','Glutes','Wall','hold',45,45,'Back flat on the wall|Thighs parallel to the floor|Knees over ankles','',1,'Back flat on the wall.|Breathe through it.'],
['splithold','Split squat hold','hold','Quads','Quads, glutes','Adductors','Bodyweight','hold',30,30,'Lower into a split squat|Hold with the back knee just off the floor|Switch legs at the target','each',1,'Stay low.|Chest up.'],
# Hamstrings
['rdl','Romanian deadlift','reps','Hamstrings','Hamstrings, glutes','Spinal erectors','Barbell','big','hinge',8,'Soft knees, push hips back|Bar slides down the thighs until a hamstring stretch|Squeeze glutes to stand','',2,'Hips back.|Flat back.'],
['sldl','Single-leg Romanian deadlift','reps','Hamstrings','Hamstrings, glutes','Balance, core','Dumbbell','mid','hinge',8,'Stand on one leg, soft knee|Hinge forward, back leg reaching behind|Stand tall, finish one side then switch','each',2,'Hips square.|Reach back.'],
['goodmorning','Good morning','reps','Hamstrings','Hamstrings','Spinal erectors, glutes','Barbell','mid','hinge',10,'Bar on upper back, soft knees|Hinge until your torso is near parallel|Drive hips forward to stand','',3,'Flat back.|Hips back.'],
['legcurl','Lying leg curl','reps','Hamstrings','Hamstrings','Calves','Machine','small','curl',12,'Pad just above the heels|Curl heels to your glutes|Lower slowly to almost straight','',1,'Hips down on the pad.|Slow on the way down.'],
['seatedcurl','Seated leg curl','reps','Hamstrings','Hamstrings','Calves','Machine','small','curl',12,'Thigh pad locked down|Curl heels under the seat|Return slowly','',1,'Sit tall.|Control it back.'],
['nordic','Nordic curl','bw','Hamstrings','Hamstrings','Glutes','Partner or anchor','mid','nordic',5,'Kneel with ankles anchored|Lower forward as slowly as you can|Catch with hands, push back up','',3,'Fight the fall.|Squeeze your glutes.'],
['hambridge','Hamstring bridge hold','hold','Hamstrings','Hamstrings','Glutes','Bodyweight','hold',30,30,'Heels on the floor, knees slightly bent|Lift hips and dig the heels in|Hold a straight line','',1,'Dig your heels in.|Hips high.'],
# Glutes
['hipthrust','Barbell hip thrust','reps','Glutes','Glutes','Hamstrings','Barbell, bench','mid','thrust',10,'Upper back on the bench, bar on hips|Drive hips up to a flat line|Squeeze glutes at the top','',2,'Chin tucked.|Squeeze your glutes.'],
['gbridge','Glute bridge','bw','Glutes','Glutes','Hamstrings','Bodyweight','small','thrust',15,'Lie on your back, feet flat|Drive hips up to a straight line|Squeeze, then lower','',1,'Heels down.|Squeeze at the top.'],
['sumo','Sumo deadlift','reps','Glutes','Glutes, adductors','Quads, back','Barbell','big','dead',5,'Wide stance, toes out|Grip inside the knees, chest up|Push the knees out and stand up','',3,'Knees out.|Chest up.'],
['gkick','Cable glute kickback','reps','Glutes','Glutes','Hamstrings','Cable, ankle strap','small','gkick',12,'Hinge slightly, hold the frame|Kick the leg straight back|Squeeze, return, then switch legs','each',1,'Squeeze the glute.|No arching.'],
['abduction','Hip abduction','reps','Glutes','Glute medius','Hip rotators','Machine','small','abd',15,'Sit tall, pads outside your knees|Push the knees out|Squeeze, then return slowly','',1,'Push out wide.|Slow return.'],
['bridge','Glute bridge hold','hold','Glutes','Glutes','Hamstrings','Bodyweight','hold',30,30,'Lie on your back, feet flat|Lift hips to a straight line|Squeeze glutes the whole time','',1,'Squeeze your glutes.|Hips high.'],
# Calves
['calf','Standing calf raise','reps','Calves','Calves','Feet, ankles','Machine or step','small','calf',15,'Balls of the feet on the edge|Rise as high as you can|Lower and sink into a deep stretch','',1,'All the way up.|Deep stretch.'],
['seatedcalf','Seated calf raise','reps','Calves','Soleus','Calves','Machine','small','calf',15,'Pad on your lower thighs|Rise onto your toes|Lower into a deep stretch','',1,'Full range.|Pause at the top.'],
['singlecalf','Single-leg calf raise','bw','Calves','Calves','Ankles, balance','Step','small','calf',12,'One foot on the edge of a step|Rise all the way up|Lower slowly, finish one side then switch','each',2,'All the way up.|Slow down.'],
['tibraise','Tibialis raise','bw','Calves','Shins (tibialis)','Ankles','Wall','small','tib',20,'Lean back against a wall, heels out|Lift your toes up high|Lower slowly','',1,'Toes high.|Slow down.'],
['calfhold','Calf raise hold','hold','Calves','Calves','Feet, ankles','Step','hold',30,30,'Rise onto the balls of your feet|Hold at the top|Keep the ankles from rolling out','',1,'Stay high.|Ankles straight.'],
# Core
['cablecrunch','Cable crunch','reps','Core','Abs','Obliques','Cable, rope','small','crunch',15,'Kneel, rope by your head|Curl ribs toward hips|Return without letting the weight pull you','',1,'Ribs to hips.|Round your spine.'],
['crunch','Crunch','bw','Core','Abs','Obliques','Bodyweight','small','crunch',20,'Lie back, knees bent|Curl shoulders off the floor|Lower slowly','',1,'Ribs down.|Exhale up.'],
['legraise','Hanging leg raise','bw','Core','Abs, hip flexors','Grip','Pull-up bar','small','raise',10,'Hang still, no swing|Raise legs to hip height or higher|Lower slowly','',2,'No swinging.|Lower slowly.'],
['abwheel','Ab wheel rollout','bw','Core','Abs','Lats, shoulders','Ab wheel','small','roll',8,'Kneel, wheel under your shoulders|Roll out with a flat back|Pull back with your abs','',2,'Ribs down.|Don\'t sag.'],
['deadbug','Dead bug','bw','Core','Deep core','Hip flexors','Bodyweight','small','dbug',10,'Lie back, arms up, knees at 90°|Reach opposite arm and leg out|Return and alternate sides','alt',1,'Low back down.|Slow and steady.'],
['russian','Russian twist','bw','Core','Obliques','Abs','Bodyweight or plate','small','twist',20,'Sit back, chest up, feet light|Twist to one side|Return through the middle and alternate','alt',1,'Chest up.|Turn your shoulders.'],
['pallof','Pallof press','reps','Core','Obliques, deep core','Shoulders','Cable or band','small','pallof',10,'Stand side-on to the cable|Press the handle straight out|Hold, return, then switch sides','each',1,'Don\'t let it turn you.|Brace.'],
['plank','Plank','hold','Core','Abs, deep core','Shoulders, glutes','Bodyweight','hold',30,30,'Elbows under shoulders|Squeeze glutes, ribs down|Body straight from head to heels','',1,'Squeeze your glutes.|Ribs down.'],
['splank','Side plank','hold','Core','Obliques','Glute medius, shoulders','Bodyweight','hold',30,30,'Elbow under the shoulder|Hips lifted in line|Hold one side, then switch','each',1,'Hips up.|Stay in one line.'],
['hollow','Hollow hold','hold','Core','Abs','Hip flexors','Bodyweight','hold',20,20,'Low back pressed into the floor|Arms and legs reach long|Lift shoulders and legs a few inches','',2,'Low back down.|Reach long.'],
['lsit','L-sit','hold','Core','Abs, hip flexors','Triceps','Parallettes or floor','hold',10,10,'Hands by your hips, press down|Lift your legs straight out|Keep shoulders down','',3,'Shoulders down.|Legs straight.'],
['copen','Copenhagen plank','hold','Core','Adductors, obliques','Glutes','Bench','hold',20,20,'Top leg on a bench, side plank position|Lift hips in line|Hold, then switch sides','each',3,'Hips high.|Squeeze the top leg.'],
]
from data_more import E_MORE,PAT_MORE
PAT.update(PAT_MORE)
E+=[r[:14] for r in E_MORE]
from data_machines import E_MACH
E+=[r[:14] for r in E_MACH]
ALT={'Step and lower':('Left leg. Step and lower.','Right leg. Step and lower.'),'Step back':('Left leg. Step back.','Right leg. Step back.'),'Reach':('Left arm, right leg. Reach.','Right arm, left leg. Reach.'),'Twist':('Twist left.','Twist right.')}
ex=[]
for r in E:
    id,name,kind,part,pri,sec,equip,rc,pat,dflt,cues,sides,lvl,tips=r
    assert kind=='hold' or pat in PAT,(id,pat)
    ex.append(dict(id=id,name=name,kind=kind,part=part,pri=pri,sec=sec,equip=equip,rc=rc,pat=None if kind=='hold' else pat,hold=pat if kind=='hold' else 0,
                   def_=dflt,cues=cues.split('|'),sides=sides,lvl=lvl,tips=tips.split('|')))
ids=[e['id'] for e in ex];assert len(ids)==len(set(ids))
json.dump({'pat':PAT,'ex':ex,'alt':ALT},open('data.json','w'),separators=(',',':'))
if __name__=='__main__':
    from collections import Counter;print(len(ex),Counter(e['part'] for e in ex))
