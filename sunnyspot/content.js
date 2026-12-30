// Everything the app says lives here. Edit words freely; keep the ids, because saved progress points at them.
const APP = 'Sunny Spot'; // also in index.html (twice) and manifest.webmanifest
const CAT = 'Smudge';      // the cat's default name; each person can rename theirs

const AREAS = {
  start: {name:'Getting started', line:'You know what to do. The doing part won’t switch on.'},
  choose:{name:'Decisions', line:'Small choices pile up until none of them get made.'},
  time:  {name:'Time', line:'There’s “now”, there’s “not now”, and deadlines live in the second one.'},
  energy:{name:'Energy and rest', line:'You run hot, then you run out.'},
  feel:  {name:'Big feelings', line:'Emotions arrive fast, loud and all at once.'},
  kind:  {name:'Self-talk', line:'You’re harder on yourself than on anyone else you know.'}
};

const SCALE = ['Rarely','Sometimes','Often','Almost always'];
// 36 statements (six per area) + 4 choices = 40
const QUIZ = [
  {id:'why', pick:'What brought you here?', o:[['stuck','I keep getting stuck'],['tired','I’m worn out'],['moods','My feelings run the show'],['curious','Just curious how my brain works']]},
  {id:'dx', pick:'Where are you with ADHD?', o:[['yes','Diagnosed'],['think','I suspect it'],['no','Not sure at all'],['na','Rather not say']]},
  {id:'s1',a:'start',q:'I put off a task even when I want it done.'},
  {id:'s2',a:'start',q:'I need the panic of a deadline to get moving.'},
  {id:'s3',a:'start',q:'I sit there telling myself to start, and don’t.'},
  {id:'s4',a:'start',q:'Boring tasks feel almost physically uncomfortable.'},
  {id:'s5',a:'start',q:'I begin things with a rush, then lose interest partway.'},
  {id:'s6',a:'start',q:'I do other useful things to avoid the one that matters.'},
  {fact:0},
  {id:'c1',a:'choose',q:'I spend longer choosing than doing.'},
  {id:'c2',a:'choose',q:'By evening, “what’s for dinner?” feels like an exam.'},
  {id:'c3',a:'choose',q:'I reopen decisions I’d already made.'},
  {id:'c4',a:'choose',q:'When everything matters, I freeze.'},
  {id:'c5',a:'choose',q:'I keep tabs, lists or baskets open because I can’t pick.'},
  {id:'c6',a:'choose',q:'I say yes quickly so the choosing will stop.'},
  {fact:1},
  {id:'t1',a:'time',q:'Things take much longer than I guessed.'},
  {id:'t2',a:'time',q:'I look up and hours have gone.'},
  {id:'t3',a:'time',q:'An afternoon appointment uses up my whole day.'},
  {id:'t4',a:'time',q:'I’m late even when I tried hard not to be.'},
  {id:'t5',a:'time',q:'A deadline doesn’t feel real until it’s very close.'},
  {id:'t6',a:'time',q:'I squeeze in one more thing before leaving.'},
  {fact:2},
  {id:'e1',a:'energy',q:'I have a big day, then need several to recover.'},
  {id:'e2',a:'energy',q:'Brain fog makes simple things hard.'},
  {id:'e3',a:'energy',q:'I forget to eat, drink or take a break.'},
  {id:'e4',a:'energy',q:'I’m tired all day and awake at bedtime.'},
  {id:'e5',a:'energy',q:'Resting feels like something I have to earn.'},
  {id:'e6',a:'energy',q:'Noise, light or busy places drain me.'},
  {id:'best', pick:'When is your brain usually at its best?', o:[['morning','Morning'],['afternoon','Afternoon'],['evening','Evening or night'],['varies','It’s a lottery']]},
  {fact:3},
  {id:'f1',a:'feel',q:'My mood can flip within minutes.'},
  {id:'f2',a:'feel',q:'A small comment can hurt for days.'},
  {id:'f3',a:'feel',q:'I avoid messages because of how they might feel.'},
  {id:'f4',a:'feel',q:'I snap, then regret it straight away.'},
  {id:'f5',a:'feel',q:'I only notice I’m upset once I’m very upset.'},
  {id:'f6',a:'feel',q:'I scroll, snack or stay busy so I don’t have to feel something.'},
  {fact:4},
  {id:'k1',a:'kind',q:'I call myself lazy, or worse.'},
  {id:'k2',a:'kind',q:'I hide how hard I’m finding things.'},
  {id:'k3',a:'kind',q:'One missed day makes me drop the whole routine.'},
  {id:'k4',a:'kind',q:'I compare myself with people who seem to cope.'},
  {id:'k5',a:'kind',q:'I apologise for things that aren’t my fault.'},
  {id:'k6',a:'kind',q:'Praise slides off me. Criticism sticks.'},
  {id:'voice', pick:'Last one. How should the cat talk to you?', o:[['soft','Gently'],['silly','Like a silly cat'],['quiet','Barely at all']]}
];

// How the first two answers show up on the plan. "a" is the area that gets a head start.
const WHY = {
  stuck: {a:'start', t:'You came because you keep getting stuck, so I’ve given “Getting started” a head start.'},
  tired: {a:'energy',t:'You came because you’re worn out, so I’ve given “Energy and rest” a head start.'},
  moods: {a:'feel',  t:'You came because your feelings run the show, so I’ve given “Big feelings” a head start.'},
  curious:{t:'You came because you’re curious. Every lesson is open in Library, in any order you like.'}
};
const DX = {
  yes:'If you ever want to explain your ADHD to someone, there’s a short guide for that in Library.',
  think:'If you ever want to get it checked, there’s a short guide to preparing for an assessment in Library.',
  no:'You don’t need to know whether it’s ADHD to use any of this. If you ever want to find out, Library has a short guide to preparing for an assessment.'
};

const FACTS = [
  {big:'94 tests', t:'“If X happens, I’ll do Y” plans beat plain good intentions across 94 separate tests, including at the hardest part: starting.', s:'Gollwitzer & Sheeran, 2006', u:'https://kops.uni-konstanz.de/entities/publication/2e749bfb-8533-437c-8203-7e788c910c5f'},
  {big:'1 in 13', t:'About 7.7% of US adults reported having ADHD in a 2025 national survey. If you know a few dozen people, you probably know someone else.', s:'CDC, National Center for Health Statistics', u:'https://www.cdc.gov/nchs/products/databriefs/db577.htm'},
  {big:'45%', t:'Of those adults, close to half were diagnosed as adults. Finding out late is ordinary.', s:'CDC, National Center for Health Statistics', u:'https://www.cdc.gov/nchs/products/databriefs/db577.htm'},
  {big:'5 minutes', t:'In a study of 111 healthy volunteers, five minutes a day of slow, sighing breaths lifted mood over a month. There’s a version in the Reset tab.', s:'Balban et al., 2023', u:'https://med.stanford.edu/news/insights/2023/02/cyclic-sighing-can-help-breathe-away-anxiety.html'},
  {big:'All ages', t:'A major review found that trouble steering emotions is common in ADHD throughout life, and causes a lot of the difficulty. It isn’t you being dramatic.', s:'Shaw et al., 2014', u:'https://pubmed.ncbi.nlm.nih.gov/24480998/'},
  {big:'53% vs 23%', t:'In a trial of 86 adults already taking ADHD medication, 53% responded to CBT, against 23% for relaxation and support. That was CBT with a therapist, not an app.', s:'Safren et al., 2010', u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3641654'}
];

// c = cards [heading, text]; q = question, then [answer, reply] pairs; x = one tiny thing to try
const MISSIONS = {
 start:{t:'When motivation goes missing', why:'You said getting going is often the hard part.', l:[
  {id:'start-1',t:'It isn’t laziness',c:[
   ['Wanting isn’t the switch','You can want a thing done, know how to do it, and still sit there. That gap has a name: trouble with task initiation. It’s one of the most common ADHD experiences, and it has very little to do with how much you care.'],
   ['Interest does the heavy lifting','Many people with ADHD find that interest, novelty, urgency or company gets them moving, while “this is important” barely registers. So the tax form loses to reorganising a drawer. The drawer had better marketing.'],
   ['Work with the switch you have','If importance won’t start the engine, borrow something that will. Put on a song you only play for this. Set a silly ten-minute race. Sit near someone. None of these are cheating. They’re the ignition.']],
   q:['You’ve avoided an email for a week. What’s most likely going on?',['I don’t care enough','If you didn’t care, it wouldn’t have bothered you all week.'],['There’s nothing pulling me in','Yes. Low interest plus a bit of dread makes a heavy door. Adding interest or company helps more than pushing.'],['I need more discipline','It’s a tempting story, but you’ve been trying hard all week. The task needs a better handle.']],
   x:'Pick one dull task and pair it with one song. The song ends, you can stop.'},
  {id:'start-2',t:'Smaller than that',c:[
   ['Your first step is probably three steps','“Do laundry” is really: find the basket, pick up clothes, carry it, sort it, find the detergent. Your brain sees the whole stack and quietly walks away. That’s a fair response to a badly labelled task.'],
   ['Shrink it until it’s a bit silly','Keep cutting until the step sounds too small to argue with. Open the document. Stand up. Put one sock in the basket. The goal of a first step is only to change what you’re doing with your hands.'],
   ['You’re allowed to stop there','This part matters. If the small step is a trick to make you do the big thing, you’ll stop trusting it. One sock counts. Often you’ll carry on, and when you don’t, the sock is still in the basket.']],
   q:['Which is the best first step for “sort out my taxes”?',['Finish section one','Still a big stack. What would your hands do first?'],['Put the envelope on the table','That’s it. It takes ten seconds, and tomorrow’s step gets easier.'],['Block out Saturday','Saturday-you may not agree to this. Give today-you something tiny.']],
   x:'Take something you’re avoiding and name a first step under thirty seconds.'},
  {id:'start-3',t:'If this, then that',c:[
   ['Good intentions float','“I’ll exercise more” has nowhere to land. It needs you to remember it, choose it and start it, all at the right moment. That’s three hard jobs for one sentence.'],
   ['Give the plan a hook','An if-then plan ties the action to something that already happens: “If I put the kettle on, then I’ll take my tablets.” The kettle does the remembering. In studies, plans shaped like this work better than simply meaning to.'],
   ['Plan for the wobble too','Make one for the moment it goes wrong: “If I’ve skipped a few days, then I’ll do the smallest version.” Now a missed day is part of the plan rather than the end of it.']],
   q:['Which plan has the strongest hook?',['I’ll journal every evening','“Evening” is hours long. What happens in it, every time?'],['If I get into bed, I’ll write one line','Clear moment, small action. The bed does the reminding.'],['I’ll try harder to journal','Trying harder isn’t a moment you can notice.']],
   x:'Write one if-then plan. There’s a worksheet for it in Library.'}]},
 choose:{t:'Decision fatigue', why:'You said choices tend to pile up.', l:[
  {id:'choose-1',t:'Why dinner feels like an exam',c:[
   ['Every choice has a price','What to wear, which reply first, whether now is a good time. Each one asks you to hold options in mind, compare them and let some go. Holding things in mind is working memory, and ADHD often leaves less of it to spare.'],
   ['It adds up quietly','You may not notice paying all day. You notice at seven in the evening, staring into the fridge as though it asked you a personal question. The question isn’t hard. You’ve just been answering questions since breakfast.'],
   ['Fewer decisions, not better ones','You don’t need to become a brilliant decider. It’s easier to have less to decide: the same breakfast, a default order, one place where keys live. Boring in the right spots leaves room elsewhere.']],
   q:['Which would save the most deciding?',['Researching the best meal plan','That adds about forty decisions. Tempting, though.'],['Same dinner every Monday','Yes. One choice, made once, used every week.'],['Deciding faster','Speed doesn’t lower the count, and the count is what tires you.']],
   x:'Choose one default for this week: a breakfast, an outfit, or a lunch order.'},
  {id:'choose-2',t:'Good enough has a shape',c:[
   ['The hunt for the best one','Looking for the best option means you can never be finished, since a better one may be one tab away. Looking for an option that does the job has an end. You’re done when you find it.'],
   ['Set the bar before you look','Decide what “good enough” means first: under $40, arrives this week, has pockets. Two or three rules at most. The first thing that passes wins, and you close the tabs.'],
   ['Regret is mostly noise','After choosing you may feel a tug to reopen it. That feeling isn’t evidence you got it wrong. Ask: “Would I pay money to redo this?” Usually the answer is a tired no.']],
   q:['You found a kettle that meets your rules. Now what?',['Check a few more, to be safe','That’s the hunt starting again. Your rules already did the checking.'],['Buy it, close the tabs','Done. You own a kettle and an evening.'],['Sleep on it','Good for houses. A kettle can survive a hasty decision.']],
   x:'Next time you shop for anything, write two rules first. First match wins.'},
  {id:'choose-3',t:'When everything is urgent',c:[
   ['The freeze makes sense','Ten things shouting at the same volume gives you no reason to pick any one. So you pick none, and feel awful about all ten. This is overload, and overload looks a lot like doing nothing.'],
   ['Get it out of your head','Write every item down, badly. On paper, ten things are only ten things. In your head they’re a crowd. The Brain dump in Reset is made for this.'],
   ['Choose by relief','Ranking by importance is another exam. Try: “Which one would I feel most relieved to be rid of?” Your gut answers that quickly, and relief is good fuel for the next one.']],
   q:['Everything’s shouting. What’s the first move?',['Make a colour-coded plan','Gorgeous. Also a new project.'],['Write it all down, messily','Yes. Get it out first. Sort later, or never.'],['Do them all a little','That keeps ten things open. One closed is worth more.']],
   x:'List what’s shouting. Circle the one that would bring the most relief.'}]},
 time:{t:'Now and not now', why:'You said time slips away from you.', l:[
  {id:'time-1',t:'Two kinds of time',c:[
   ['Now, and not now','Lots of people with ADHD describe time as having two settings. Something is happening now, or it’s in a fog called “later”. A deadline three weeks out and one three months out can feel exactly the same.'],
   ['You can’t feel it, so look at it','If your inner clock is unreliable, put time where your eyes are. An analogue clock. A timer with a shrinking colour. A paper calendar on the wall you walk past. Seeing it does what sensing it can’t.'],
   ['Bring “later” closer','Give far-off things a piece that lives in now. “Report due on the 30th” is fog. “Today I name the file” is a thing. You’re moving a corner of it over the border.']],
   q:['What helps most with a deadline a month away?',['Remembering it’s important','Importance doesn’t change how far off it feels.'],['A tiny piece due today','Yes. That part exists in “now”, so you can actually touch it.'],['Waiting for the pressure','It works sometimes, and it costs you a week of recovery.']],
   x:'Put one clock where you lose the most time. The bathroom counts.'},
  {id:'time-2',t:'The magic five minutes',c:[
   ['“It’ll take five minutes”','It will not. We tend to picture the main bit and forget the edges: finding shoes, the lift, one last email. Almost everyone underestimates. ADHD often makes the gap wider.'],
   ['Time it once','Pick something you do often and time it, without trying to be quick. Leaving the house might be twenty-two minutes. Now you have a fact, and facts are kinder than guesses.'],
   ['Until then, double it','No data? Guess, then double. If you’re early, you’ve got a small pocket of nothing, which is a lovely thing to own.']],
   q:['You guess the trip takes 15 minutes. You should plan for…',['15, if I hurry','Hurrying is how the keys get left in the fridge.'],['30','Doubling covers shoes, lifts and the going-back-for-your-phone.'],['I’ll see how it goes','You know how it goes.']],
   x:'Time one everyday thing today. Just watch, no racing.'},
  {id:'time-3',t:'Waiting mode',c:[
   ['The 3pm problem','You’ve got something at three, so the day is ruined from breakfast. You can’t start anything in case you lose track. People call this waiting mode. It’s a sensible guard against being late, only it stands watch all day.'],
   ['Hand over the watch','You’re on guard because nobody else is. Set two alarms: one for “start getting ready”, one for “leave now”. Label them. Now something else is watching the clock.'],
   ['Fill it with small, closable things','Waiting time is poor for deep work and good for things with an obvious end: one shelf, one reply, one shower. If all you do is rest, rest properly. You’re off duty.']],
   q:['Why do two alarms help more than one?',['One might not go off','Fair, but there’s more to it.'],['Getting ready takes time too','Yes. The first protects the part we always forget.'],['Louder is better','Your neighbours disagree.']],
   x:'For your next appointment, set a “get ready” alarm and a “leave” alarm.'}]},
 energy:{t:'Running on empty', why:'You said your energy surges and crashes.', l:[
  {id:'energy-1',t:'Boom, then bust',c:[
   ['The good-day trap','A good day arrives and you do everything, because who knows when the next one is coming. Then you lose three days to the sofa. The crash isn’t a mystery. It’s the bill.'],
   ['Stop with some left','It feels wrong to stop while it’s going well. Try stopping at about three-quarters. You’ll leave a clear next step for tomorrow and enough of you to do it.'],
   ['Watch the pattern, not the day','One low day tells you little. A few check-ins show the shape: when you dip, and what came before. That’s what the energy map is for. It isn’t a score.']],
   q:['It’s 4pm on a brilliant day. You’ve got momentum. Best move?',['Keep going until it runs out','Tempting. Thursday-you would like a word.'],['Stop soon, note the next step','Yes. You keep some energy and tomorrow gets an easy start.'],['Start another project too','The good-day trap, wearing a hat.']],
   x:'Next time you’re flying, stop while you still like it.'},
  {id:'energy-2',t:'Fog has reasons',c:[
   ['Check the boring things','Brain fog feels like a verdict on you. Often it’s a missed lunch, a dry mouth, a short night, a loud room. ADHD can make body signals easy to miss, so you find out late, as fog.'],
   ['Four quick questions','Have I eaten? Have I had water? Have I moved? Is something too loud, bright or itchy? Fix the easiest one first and give it fifteen minutes.'],
   ['Some fog stays','Sometimes you check all four and it’s still foggy. Then the job changes: do low-stakes things, or rest. If fog is there most days, that’s worth telling a doctor. It has many possible causes.']],
   q:['Foggy at 2pm. First question?',['What’s wrong with me?','Nothing a question that size can answer. Try a smaller one.'],['Have I had lunch?','Dull, and right surprisingly often.'],['Can I push through?','Maybe, slowly. A sandwich is quicker.']],
   x:'Put water where you’ll trip over it. Nearly literally.'},
  {id:'energy-3',t:'Rest that works',c:[
   ['Scrolling isn’t always resting','Two hours on your phone can leave you more tired. It’s stimulating, it has no end, and part of you spends it feeling guilty. That’s a second job.'],
   ['What kind of tired?','Tired body: lie down. Tired head: do something simple with your hands. Tired of people: be alone. Under-stimulated and tired: you may need music, movement or a friend, not a nap.'],
   ['You don’t have to earn it','Rest isn’t a prize for finishing, since the list never finishes. It’s part of how the list gets done. Take it early and you’ll need less of it.']],
   q:['You’ve been in meetings all day. Your body’s restless. What might help?',['Lying down with your phone','More input for a full head, and a restless body lying still.'],['A walk with no podcast','Good match. Your body moves while your head gets quiet.'],['Catching up on email','That’s the meetings again, in writing.']],
   x:'Name your tired before you rest: body, head, people or bored.'}]},
 feel:{t:'What avoidance is protecting', why:'You said feelings can take over.', l:[
  {id:'feel-1',t:'Loud feelings, fast',c:[
   ['Zero to a hundred','Feelings with ADHD often arrive quickly and at full volume. Researchers call it emotion dysregulation. It means the volume knob is stiff. It doesn’t mean the feeling is wrong or that you’re too much.'],
   ['The wave has a shape','A strong feeling rises, peaks and falls, even when it swears it won’t. Your job in the first few minutes is small: don’t send the message, don’t quit the job, get to the other side.'],
   ['Say its name','Putting a feeling into words can take some heat out of it. “I notice I’m embarrassed” leaves a little room between you and it. “I’m a disaster” leaves none.']],
   q:['Which sentence gives you the most room?',['I’m so stupid','That’s a verdict, and it isn’t a feeling at all.'],['I notice I’m embarrassed','Yes. You’re the one noticing, so there’s more to you than this.'],['It’s fine, whatever','It’s waiting for you round the corner.']],
   x:'Next time something stings, say “I notice I’m feeling…” out loud.'},
  {id:'feel-2',t:'The thing under the thing',c:[
   ['You’re rarely avoiding the task','You’re avoiding how the task feels. The unopened letter isn’t heavy. The dread of what it says is. Once you see it’s a feeling you’re dodging, the task shrinks back to its real size.'],
   ['Avoiding works, briefly','You close the tab and feel better straight away. That relief teaches your brain to do it again, and meanwhile the dread grows. It’s a loop. Loops can be interrupted.'],
   ['Get near it, gently','You don’t need to leap in. Get slightly closer than is comfortable, for two minutes. Hold the letter. Read the first line. Dread usually has less to say up close.']],
   q:['You haven’t opened a message from your boss. What are you avoiding?',['The message','The message is words on a screen. What do you expect to feel?'],['How I think I’ll feel','That’s the one. Name it, then read the first line.'],['Work in general','Perhaps. But this one message has a particular flavour of dread.']],
   x:'Pick something you’re dodging and finish: “I’m avoiding feeling…”'},
  {id:'feel-3',t:'When a comment stings',c:[
   ['Three words, three days','“Can we talk?” and your stomach drops through the floor. Many people with ADHD describe intense pain around criticism or rejection, real or guessed. Years of being corrected can make you quick to hear it.'],
   ['Fact, or story?','Fact: they replied “ok.” Story: they’re angry and it’s over. Both feel equally true in the moment. Splitting them doesn’t mean your story’s wrong. It means you haven’t checked yet.'],
   ['Two other endings','Come up with two more explanations. They were driving. They always text like that. You don’t have to believe them. You only need the first story to stop being the only one.']],
   q:['A friend cancels. Which one’s the fact?',['They don’t want to see me','A story. Possible, but unchecked.'],['They cancelled tonight','Yes. That’s all you know so far.'],['I did something wrong','A story, and a familiar one, maybe.']],
   x:'Take one sting from this week and write: fact, story, two other endings.'}]},
 kind:{t:'The voice in your head', why:'You said you’re hard on yourself.', l:[
  {id:'kind-1',t:'Where that voice came from',c:[
   ['You’ve heard it a lot','“You’d do so well if you just applied yourself.” Hear that often enough and you start saying it for them. The voice feels like truth because it’s old, not because it’s accurate.'],
   ['It thinks it’s helping','The critic believes that if it’s harsh enough, you’ll finally change. Look at the results so far. Shame is good at making you hide things and poor at making you do them.'],
   ['Swap the word','You don’t need to love yourself by Friday. Just make the sentence more accurate. “I’m lazy” becomes “I couldn’t get started today.” Same facts, no name-calling, and now there’s something to work on.']],
   q:['Which is the most accurate?',['I’m useless at everything','Everything? You’re reading this, for a start.'],['I forgot, and I’d like a reminder','Yes. It says what happened and what would help.'],['I’m amazing and never forget','Nice try. The point is true, not shiny.']],
   x:'Catch one harsh sentence today and rewrite it as a plain fact.'},
  {id:'kind-2',t:'All, or a little',c:[
   ['The snapped streak','Eleven days of a new habit, one miss, and it’s gone. That’s all-or-nothing thinking, a classic pattern in CBT. If it only counts when it’s perfect, it’s only ever one bad day from over.'],
   ['There’s no streak here','You’ll notice this app doesn’t count your days. That’s on purpose. Coming back is the skill, and you can’t practise coming back without having gone away.'],
   ['Have a floor','Give each habit a tiny version for bad days. Brushing teeth: rinse. Walk: stand outside. The floor keeps the thing alive until you’ve got more to give it.']],
   q:['You missed a week of journaling. What now?',['Catch up on every day','A backlog. The fastest way to quit.'],['Write one line today','Yes. The week can stay blank. Blank is fine.'],['Start fresh in January','That’s a long time to wait for one line.']],
   x:'Pick a habit you like and decide on its bad-day version.'},
  {id:'kind-3',t:'Talk like a friend',c:[
   ['The double standard','A friend forgets your birthday and says they’ve been swamped. You say “don’t worry.” You forget theirs and you’re a monster. Same mistake, two judges.'],
   ['Borrow the other judge','When you’re in it, ask: “What would I say if this were a friend?” Then say that, with your own name in it. It’ll feel corny. Corny is survivable.'],
   ['Kind isn’t letting yourself off','A good friend also says “so, shall we sort it out?” You can take responsibility without the beating first. People tend to repair things sooner when they’re not busy hiding.']],
   q:['Your friend missed a deadline. You’d say…',['You always do this','You wouldn’t. So why does your own head get to?'],['That’s rough. What’s the next bit?','There it is. Kind, and still moving.'],['Doesn’t matter at all','Sweet, though they may want help more than a shrug.']],
   x:'Write yourself the text you’d send a friend in your spot.'}]},
 keep:{t:'Making it last', why:'The last mission: keep what worked and drop the rest.', l:[
  {id:'keep-1',t:'What actually helped?',c:[
   ['Not all of it was for you','Some of these ideas will have landed, some won’t. That’s information. A tool that works for everyone else and not for you is just the wrong tool.'],
   ['Keep three at most','Pick up to three you’d really use. A short list survives a bad week. A long one becomes another thing to feel behind on.'],
   ['Expect them to go stale','A trick that worked wonderfully may stop. Novelty wears off, which is very ADHD. It didn’t fail. Rotate it out and bring it back in spring.']],
   q:['Your favourite trick stops working. That means…',['I’ve failed again','You used it until it ran out. That’s a success with an end date.'],['Time to rotate','Yes. Swap it for another and come back later.'],['Nothing ever works','It did, for a while. “A while” counts.']],
   x:'Open your kept ideas in Library and remove one you’ll never use.'},
  {id:'keep-2',t:'Let the room remember',c:[
   ['Put it in the way','Out of sight often means out of existence. So keep things where they’re used, where you’ll see them. Medication by the kettle. The bag on the door handle. Tidy is optional, visible isn’t.'],
   ['Make the good thing closer','Each extra step is a place to fall off. Take steps away from what you want to do, and add one to what you don’t. Charger in the hall, book on the pillow.'],
   ['Ask people, too','Someone working beside you, even silently, can make starting easier. People call it body doubling. Ask: “Can you sit with me while I do this?” It’s a perfectly good favour.']],
   q:['You keep forgetting your vitamins. Try…',['Remembering harder','Your memory already has a full-time job.'],['Leaving them by the kettle','Yes. The room does the remembering.'],['A drawer organiser','Now they’re tidy, and invisible.']],
   x:'Move one thing to where you’ll trip over it.'},
  {id:'keep-3',t:'A note for a bad week',c:[
   ['There’ll be one','Not because you’ll slip up. Because weeks vary. The you who’s reading this has more to give than the you who’ll need it, so do that person a favour.'],
   ['Write it now','Three lines: what a bad week looks like, one thing that helps, one person to text. Keep it plain. Bad-week-you doesn’t want a pep talk.'],
   ['And know when it’s more','If low mood or worry sticks around most days, or you’re struggling to stay safe, that’s a moment for a person rather than an app. The help button at the top is always there.']],
   q:['What belongs in the note?',['A full recovery plan','Bad-week-you will not read page two.'],['One thing that helps','Yes. One thing, one person, plain words.'],['A list of goals','They can wait. They’re good at waiting.']],
   x:'Use the “Bad week note” worksheet in Library. It takes two minutes.'}]}
};

const PROMPTS = [
  ['After a tough moment',['What happened, in one plain sentence?','What did you feel first, before the second feeling arrived?','What did you need that you didn’t get?','What’s the fact, and what’s the story?']],
  ['Stuck',['What are you avoiding feeling?','If this were easy, what would you do first?','What would you be relieved to never do again?','What’s the thirty-second version?']],
  ['Ordinary day',['What took less effort than you expected?','What did you do today that nobody saw?','When did you feel most like yourself?','What do you want more of tomorrow?']],
  ['Kinder',['What would you say to a friend in your spot?','What are you pretending is fine?','What did past-you do that helped today-you?','Which rule are you following that nobody made?']]
];

// Worksheets save into the journal
const SHEETS = [
  {id:'ifthen',t:'If-then plan',d:'Tie one small action to something that already happens.',f:[['If','I put the kettle on'],['Then I will','take my tablets'],['And if I miss a few days, I will','just start again at the next cup']]},
  {id:'menu',t:'Good-stuff menu',d:'Choose what lifts you now, so you don’t have to think of it when you’re flat.',f:[['Two minutes','one loud song, cold water on my face'],['Twenty minutes','walk round the block, call someone'],['Goes well with chores','a podcast, a friend on speaker'],['Fun, but easy to get lost in','phone games']]},
  {id:'thought',t:'Thought check',d:'A short CBT-style look at a thought that won’t leave.',f:[['What happened','They replied “ok.”'],['What my head says it means','They’re angry with me'],['What supports that','It was shorter than usual'],['What doesn’t','They were at work'],['A fairer version','I don’t know yet. I can ask.']]},
  {id:'badweek',t:'Bad week note',d:'Write to the you who’ll need it.',f:[['A bad week looks like','I stop replying and eat cereal'],['One thing that helps','a shower, then sitting outside'],['One person to text','someone who won’t need the whole story']]}
];

const GUIDES = [
  {id:'assess',t:'Getting ready for an ADHD assessment',b:['You don’t have to prove anything. Bring examples and let them decide what fits.','Note three or four real situations: work, home, money, friendships. What happens, how often, what it costs you.','Think back to before you were about twelve. Old school reports or a relative’s memory can help.','List your medication, sleep, other diagnoses and any family history.','Write your questions down. “What else could this be?” is a good one, since anxiety, low mood, sleep and thyroid problems can look similar.','If you freeze in appointments, hand over the paper. That’s allowed.']},
  {id:'tell',t:'Telling someone how your brain works',b:['Pick one person and one situation. You’re not giving a lecture on ADHD.','Say what they see, what’s going on, and what helps: “When I go quiet in meetings I’m overloaded, not bored. Notes afterwards help.”','Ask for one specific thing.','You don’t owe anyone your diagnosis. The request works without it.','If you’re asking at work, many countries give people with ADHD a right to reasonable adjustments. Check your local rules.']},
  {id:'room',t:'The ten-minute room rescue',b:['Get one bag and one basket. Set ten minutes.','Rubbish into the bag. Only rubbish.','Cups and plates to the sink. Don’t wash them.','Clothes into the basket. Clean or dirty, doesn’t matter now.','Anything that lives elsewhere goes in a pile by the door.','Timer’s gone? Stop. It’s better than it was, and that was the job.']}
];

const LINKS = [
  ['CHADD, for adults','US non-profit: articles, support groups, finding professionals.','https://chadd.org/for-adults/overview/'],
  ['ADDA','Run for adults with ADHD, with virtual peer support groups.','https://add.org/'],
  ['NHS: ADHD in adults','Plain-language guide to symptoms, assessment and treatment.','https://www.nhs.uk/conditions/adhd-adults/'],
  ['CDC: ADHD in adults','US figures and an overview.','https://www.cdc.gov/adhd/data/adhd-in-adults.html'],
  ['NHS: what CBT is','What cognitive behavioural therapy involves and how to get it.','https://www.nhs.uk/mental-health/talking-therapies-medicine-treatments/talking-therapies-and-counselling/cognitive-behavioural-therapy-cbt/']
];

// "Just pick for me": each answer starts the first thing listed, then "Try something else" moves along.
// [tool, setting]: minutes for breathe and sit, which sound for sound. The tool ids are in app.js.
const PICKS = {
  much: {t:'It’s all too much', go:[['breathe',1],['ground'],['name'],['sound','brown']]},
  stuck:{t:'I’m stuck',         go:[['sit',5],['dump'],['shake']]},
  flat: {t:'I feel flat',       go:[['shake'],['sit',5],['sound','purr']]},
  sleep:{t:'I can’t sleep',     go:[['breathe',3],['dump'],['sound','purr']]},
  dunno:{t:'No idea',           go:[['breathe',1],['sound','purr'],['ground']]}
};
const PICK_STEP = 'Just the first tiny bit'; // what the cat says when it starts a timer for you

const SAYS = {
  soft:['You opened this. That’s enough of a start.','Nothing here is overdue.','We can go slowly. I only have one speed anyway.','You don’t have to feel ready.','Whatever today is, it’s allowed.','Have you had some water? No rush.',
    'You can start in the middle. I always do.','One thing is a whole plan.','It’s okay if yesterday didn’t go how you wanted.','You can leave whenever you like. I’ll still be glad you came.','Resting counts as doing something.','Nobody’s keeping score here.','Smaller is allowed. Even smaller is allowed too.','You’re not behind. There isn’t a behind.','If you forgot something, hello, me too.','Let’s just be here for a second.','Your shoulders might like to come down a bit.','Half done is still some done.','You can change your mind. It’s yours.','Hard days don’t cancel the good ones.','I like it when you visit. There’s no schedule.','You’ve got through a lot of days already.','It makes sense that this is hard.','A snack might help. It often helps me.'],
  silly:['I knocked your to-do list off the table. You’re welcome.','I’ve been awake for four minutes. Exhausting.','I looked into it, and you’re doing fine.','My plan today: sit. Then sit somewhere else.','I forgot why I came in here too.','If it fits, you can sits. Same for goals.',
    'I sat in a box today. Productivity is personal.','I ran across the room at full speed. No reason.','I’ve reviewed your open tabs. Keep them all.','I stared at a wall for an hour. Very good wall.','Big plans today. First, a nap to prepare for them.','I ask for doors to be opened, then don’t go through. So I get it.','I’m not lazy. I’m solar powered.','Something moved. Anyway, hi.','I washed one paw and forgot the others. It’s fine.','Your lap has been approved for sitting.','I had one job. I’ve forgotten it. Lovely day.','I’d help with the laundry, but it’s warm and I live there now.','You meant to do one thing and did six others? Same.','You’re my best human. Don’t tell the sunbeam.','I have four paws and zero deadlines.','I hid a pen under the sofa. For later. For both of us.','My to-do list says “nap”. I’ve already done it twice.','I blinked at you slowly. That’s a big deal where I’m from.'],
  quiet:['Mrr.','Hi.','…','Here.','Slow blink.','Still here.','Purr.','No rush.','Mm.','Sunbeam.','Yawn.','Stretch.','There you are.','Warm spot.','Sit?']
};
// said after a few days away, on a low-battery day, and when a mission is finished
const SAY_BACK = {
  soft:['Hello again. Nothing piled up while you were out.','There you are. Same cat, same spot.','Welcome back. You don’t need to catch up on anything.'],
  silly:['Oh, it’s you. I kept your spot warm. For myself.','You’re back! I noticed eventually.','I told everyone you’d be back. “Everyone” is the sofa.'],
  quiet:['Hi again.','Oh. You.','Mrrp.']};
const SAY_LOW = {
  soft:['Then today is a small day. I’ll sit with you.','Small days are still days.','Nothing needs fixing today.'],
  silly:['Low battery? Excellent. Loaf mode for both of us.','I was going to do nothing today anyway. Join me.','Today’s goal: be a cushion.'],
  quiet:['Stay. Rest.','Nap.','I’m here.']};
const SAY_DONE = {
  soft:['That’s plenty for one day.','You can put it all down now.','Good stopping place. I’ll keep your spot.'],
  silly:['You learned things. I had a nap. Great teamwork.','That’s enough learning. My head is full and I wasn’t even listening.','Done! Let’s celebrate by lying down.'],
  quiet:['Good.','Enough.','Nap now.']};
