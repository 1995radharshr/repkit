# Warm-up (dynamic) and cool-down (static stretch) moves and routines.
# Warm-ups follow the usual pattern: a little light cardio to raise heart rate, then dynamic
# movements for the joints and muscles about to be trained. Cool-downs: easy breathing,
# then static stretches held about 30 seconds (each side where it applies).
import json,os
# id: (name, seconds, each side?, spoken cue, how-to line)
W={
 'jacks':('Jumping jacks',40,0,'Light and springy. Breathe steadily.','Jump feet out while arms sweep overhead, then back in. Step it out for a low-impact version.'),
 'march':('High-knee march',40,0,'Drive the knees up and swing the arms.','March on the spot, lifting each knee to hip height.'),
 'skips':('Butt kicks',30,0,'Quick feet, heels to glutes.','Jog on the spot, kicking heels up toward your glutes.'),
 'armcirc':('Arm circles',30,0,'Small circles getting bigger. Reverse halfway.','Arms out to the sides; circle forward, then backward.'),
 'armswing':('Cross-body arm swings',30,0,'Open wide, then hug across the chest.','Swing both arms open wide, then across your chest, alternating which arm is on top.'),
 'shroll':('Shoulder rolls',30,0,'Roll up, back and down. Slow and smooth.','Lift shoulders to ears, roll them back and down. Reverse halfway.'),
 'wallslide':('Wall slides',40,0,'Back flat, slide the arms up and down.','Back and forearms against a wall; slide arms up overhead and back down.'),
 'scappu':('Scapular push-ups',40,0,'Arms straight. Squeeze the shoulder blades, then spread them.','In a plank on hands, let the chest sink between the shoulder blades, then push the floor away.'),
 'catcow':('Cat-cow',40,0,'Round the back, then arch. Move with your breath.','On hands and knees, round your spine up, then let the belly drop and lift the chest.'),
 'tspine':('Open-book rotations',40,1,'Rotate from the upper back and follow your hand.','On hands and knees, hand behind head; rotate the elbow down, then up to the ceiling.'),
 'wgs':("World's greatest stretch",50,1,'Lunge, elbow down, then rotate up to the sky.','From a long lunge, place both hands inside the front foot, then rotate the inside arm up.'),
 'inchworm':('Inchworms',40,0,'Walk the hands out to a plank, then back to the feet.','Hinge forward, walk hands out to plank, walk them back and stand.'),
 'bwsquat':('Bodyweight squats',40,0,'Sit back and down. Chest up, knees out.','Feet shoulder-width; squat to a comfortable depth and stand tall.'),
 'legfb':('Leg swings, front to back',40,1,'Hold on for balance. Let the leg swing freely.','Hold a wall and swing one leg forward and back, gradually higher.'),
 'legside':('Leg swings, side to side',30,1,'Swing across the body and out.','Face the wall and swing one leg across your body and out to the side.'),
 'revlunge':('Reverse lunges',40,0,'Step back and lower gently. Alternate legs.','Step one foot back and lower the back knee toward the floor; alternate.'),
 'hipcirc':('Hip circles',30,0,'Hands on hips. Big, slow circles. Reverse halfway.','Hands on hips, draw big circles with the hips; switch direction halfway.'),
 'bridge':('Glute bridges',40,0,'Drive through the heels and squeeze at the top.','Lie on your back, knees bent; lift the hips until body is straight from knees to shoulders.'),
 'hinge':('Bodyweight good mornings',40,0,'Soft knees. Push the hips back, flat back.','Hands on hips or behind head; push hips back until you feel the hamstrings, then stand.'),
 'calfr':('Calf raises',40,0,'Up onto the toes, slow on the way down.','Rise onto the balls of your feet, pause, lower slowly.'),
 'ankle':('Ankle circles',30,1,'Draw circles with the toes. Reverse halfway.','Lift one foot and circle the ankle both directions.'),
 'wristc':('Wrist circles',30,0,'Interlace the fingers and roll the wrists.','Interlace fingers and circle the wrists both directions; then open and close the fists.'),
 'deadbug':('Dead bugs',40,0,'Low back pressed down. Opposite arm and leg.','On your back, arms up, knees over hips; lower opposite arm and leg, then switch.'),
 'birddog':('Bird dogs',40,0,'Reach long. Keep the hips level.','On hands and knees, reach one arm forward and the opposite leg back; alternate.'),
 'twist':('Standing torso twists',30,0,'Turn from the waist, let the arms swing.','Feet hip-width, rotate side to side letting the arms follow loosely.'),
 'pushpike':('Push-up to downward dog',40,0,'Lower down, push up, then lift the hips high.','Do an easy push-up (knees down is fine), then push your hips up and back.'),
 # cool-down
 'breathe':('Easy breathing',40,0,'In through the nose, long slow breath out. Let the heart rate settle.','Walk slowly or stand tall; breathe in for four, out for six.'),
 'walk':('Slow walk',60,0,'Easy pace. Shake out the arms and legs.','Walk around slowly, letting your breathing return to normal.'),
 'chest':('Doorway chest stretch',30,1,'Gently lean through. Feel the stretch across the chest.','Forearm on a door frame at shoulder height; step through until you feel the chest stretch.'),
 'xbody':('Cross-body shoulder stretch',30,1,'Pull the arm across. Shoulders relaxed.','Bring one arm across your chest and hold it with the other arm.'),
 'tri':('Overhead triceps stretch',30,1,'Elbow up, hand down the back.','Reach one hand down your back; gently press the elbow with the other hand.'),
 'bicep':('Wall biceps stretch',30,1,'Arm straight, turn gently away.','Palm flat on a wall behind you at shoulder height; turn your body away.'),
 'wflex':('Wrist flexor stretch',30,1,'Palm up, gently pull the fingers back.','Arm straight, palm up; use the other hand to ease the fingers down and back.'),
 'wext':('Wrist extensor stretch',30,1,'Palm down, gently pull the hand toward you.','Arm straight, palm down; ease the back of the hand toward you.'),
 'child':("Child's pose",40,0,'Sink the hips back and breathe into the back.','Kneel, sit back on your heels and reach your arms forward on the floor.'),
 'lat':('Side reach stretch',30,1,'Reach up and over. Long through the side.','Stand tall, reach one arm overhead and lean gently to the opposite side.'),
 'cobra':('Cobra stretch',30,0,'Hips down, lift the chest gently.','Lie face down, hands under shoulders; press up gently, keeping hips on the floor.'),
 'knees':('Knees to chest',30,0,'Hug the knees in and relax the lower back.','Lie on your back and hug both knees toward your chest.'),
 'supine':('Lying spinal twist',30,1,'Knees to one side, look the other way.','On your back, drop bent knees to one side, arms out wide.'),
 'fig4':('Figure-four glute stretch',30,1,'Ankle over the knee. Pull the leg in gently.','On your back, cross one ankle over the other knee and pull the thigh toward you.'),
 'quad':('Standing quad stretch',30,1,'Knees together, hips forward.','Hold a wall, pull one heel toward your glute, knees together.'),
 'ham':('Seated hamstring stretch',30,1,'Long spine, reach toward the foot.','Sit with one leg straight; hinge forward from the hips toward that foot.'),
 'hipflex':('Kneeling hip flexor stretch',30,1,'Squeeze the glute and shift forward.','Half-kneel; tuck the pelvis and shift your weight forward until the front of the hip stretches.'),
 'calf':('Wall calf stretch',30,1,'Back heel down, lean into the wall.','Hands on a wall, one leg back straight with the heel down; lean forward.'),
 'butterfly':('Butterfly stretch',30,0,'Soles together, let the knees fall.','Sit with the soles of the feet together; gently ease the knees down.'),
 'neck':('Neck side stretch',30,1,'Ear toward the shoulder. Breathe.','Tilt your head toward one shoulder; keep the other shoulder down.'),
}
# Routines: warm-up = light cardio first, then dynamic moves; cool-down = easy breathing, then stretches.
R={
 'Full body':(['jacks','armcirc','catcow','bwsquat','wgs','inchworm','legfb'],['walk','child','cobra','quad','ham','fig4','xbody','chest']),
 'Chest':(['jacks','armswing','armcirc','scappu','pushpike'],['breathe','chest','xbody','cobra','neck']),
 'Back':(['jacks','catcow','tspine','shroll','scappu'],['breathe','child','lat','supine','knees']),
 'Shoulders':(['jacks','armcirc','shroll','wallslide','armswing'],['breathe','xbody','tri','neck','chest']),
 'Biceps':(['jacks','armcirc','armswing','wristc'],['breathe','bicep','wflex','xbody']),
 'Triceps':(['jacks','armcirc','armswing','scappu'],['breathe','tri','xbody','wext']),
 'Forearms':(['march','wristc','armcirc','armswing'],['breathe','wflex','wext']),
 'Quads':(['march','bwsquat','revlunge','legfb','ankle'],['walk','quad','hipflex','ham','calf']),
 'Hamstrings':(['march','hinge','legfb','inchworm','bridge'],['walk','ham','fig4','knees','calf']),
 'Glutes':(['march','hipcirc','bridge','legside','bwsquat'],['walk','fig4','hipflex','butterfly','supine']),
 'Calves':(['skips','ankle','calfr','legfb'],['walk','calf','ham']),
 'Core':(['march','catcow','twist','deadbug','birddog'],['breathe','cobra','child','supine','knees']),
}
def data():return {'moves':{k:{'n':v[0],'s':v[1],'side':v[2],'cue':v[3],'how':v[4]} for k,v in W.items()},'rt':{k:{'w':a,'c':b} for k,(a,b) in R.items()}}
def phrases():
    P={f'wm_{k}':f'{v[0]}. {v[3]}' for k,v in W.items()}
    P.update({'wm_switch':'Switch sides.','wm_warm':"Let's warm up. Start easy and build.",'wm_cool':'Time to cool down. Breathe and let it go.',
      'wm_wdone':"Warm-up done. You're ready to train.",'wm_cdone':'Cool-down done. Great work today.','wm_next':'Next.','wm_10':'Ten seconds.'})
    return P
if __name__=='__main__':
    d=data();assert all(m in W for r in R.values() for x in r for m in x)
    for k,(a,b) in R.items():print(k,sum(W[m][1]*(2 if W[m][2] else 1) for m in a)//60,'min warm,',sum(W[m][1]*(2 if W[m][2] else 1) for m in b)//60,'min cool')
