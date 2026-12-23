// Only the scope comes from the project description in the English home.
// The conversations, lessons and rules are our own illustrative examples.
export const copy={
 case:{
  id:"case",title:"One place left",chapter:"Case study",serial:"01",project:"Otter Swim Club",length:"3 min",
  intro:"Can one more swimmer join the five o’clock class? The person answering the phone has a few seconds to decide.",
  label:"Otter Swim Club · Membership, course booking and facility integration",
  caption:"Six places in each of four lanes. The copper cross marks the last opening at 17:00.",
  credit:"The project is real. The timetable, counts and working example on this page are illustrative.",
  excerpt:"A receptionist needs to see whether the last place is still free while a swimmer waits on the phone.",
  summary:[
    ["Question","Can the desk offer the last place?"],
    ["Decision","Count a temporary hold until someone releases it."],
    ["Try it","Compare 17:00 and 18:00 in the class list."]
  ],
  sections:[
   {title:"The call",short:"The call",paragraphs:[
    "A swimmer calls on the way home. They could make either the five or the six o’clock class, but the earlier one would get them home in time for dinner.",
    "At Otter Swim Club, the project brought membership, course booking and facility integration together. To see why those things belong in the same conversation, follow one <i>illustrative</i> call through the desk.",
    "The receptionist knows the swimmer, knows the class and knows the pool. There is one thing they can’t know just by looking across the room. Has somebody else already promised that last place?"
   ]},
   {title:"What the count leaves out",short:"The count",paragraphs:[
    "In this example, four lanes can take six swimmers each. There are 21 bookings against a limit of 24. Three places look open.",
    "Two of them are on hold. A colleague has set them aside while a family checks whether both children can come. Those places are still empty on the pool plan. They are already spoken for at the desk.",
    "That leaves one place to offer. At six, all 24 are booked. The useful comparison fits on two lines."
   ],compare:true,aside:"The numbers in this example belong to a sample day. No member names or private booking records are used."},
   {title:"A decision the desk can check",short:"The decision",paragraphs:[
    "The class list puts the time and the remaining places next to the name. Open a row and you can see what went into the count. A temporary hold has its own line, so it can be questioned or released without changing a booking.",
    "Try holding the last place at 17:00. Watch the count change in the list. Then undo the hold. You should be able to explain both changes to the person on the phone."
   ],quote:"The next person to answer the phone should know which promises are still open.",hands:true},
   {title:"At the next shift",short:"Next shift",paragraphs:[
    "A shift ends before the family calls back. At handover the question is small and specific. Which classes still have holds?",
    "A colleague can filter the list, open the relevant class and read the three numbers again. That makes a good first test of a booking tool. Ask two people on different shifts to explain the same total.",
    "We would take that question back to the people who run the desk. They know when a hold should end, who can release it and which exceptions matter on a busy afternoon."
   ]}
  ],
  quote:"The next person to answer the phone should know which promises are still open.",
  sources:[
   ["Project scope","Walking Whale’s English project index lists member management, course booking and facility integration for Otter Swim Club."],
   ["Illustration","The calls, class names, times, counts and hold rules here were written to test the interface. They describe a possible workflow."]
  ]
 },
 essay:{
  id:"essay",title:"Before we say yes",chapter:"Field note",serial:"02",project:"Walking Whale",length:"4 min",
  intro:"The moment just before someone makes a promise is a useful place to start designing software.",
  label:"Walking Whale · A note on designing with a team",
  caption:"A pause on the phone can tell us where to begin.",
  credit:"An essay by Walking Whale. The conversations and examples are illustrative.",
  excerpt:"Ask a colleague to take you back to the last time they paused before saying yes. What did they need to check?",
  summary:[
    ["Ask","When did you last hesitate?"],
    ["Observe","Which record did you check, and whose word did you need?"],
    ["Try","Let a colleague explain the same decision at handover."]
  ],
  sections:[
   {title:"Listen for the pause",short:"The pause",paragraphs:[
    "Someone calls to ask about a class. The person at the desk has the timetable open. They know the caller. They have taught this class themselves. Yet before they answer, they turn away from the screen and ask a colleague a question.",
    "That small turn of the head is easy to miss. A week later, in a meeting about a new booking system, nobody remembers it. Everyone remembers that the timetable is hard to read.",
    "There is a simple way back into that moment. Ask the person at the desk to walk you through the last call they took. Give them the screen they had in front of them. Let them move at their usual pace. When they turn to ask someone a question, wait for the answer.",
    "The words that come back often tell us which part of the work is missing from the screen."
   ]},
   {title:"Follow one word",short:"One word",paragraphs:[
    "Consider the word <i>available</i>. A booking list can use it to mean that a row is empty. A receptionist might use it to mean that they can promise a place without letting somebody else down.",
    "Suppose a family has asked for two places and needs five minutes to check its plans. The two empty rows have acquired a history. Someone at the desk can tell you what happened. On the timetable, nothing has changed.",
    "Try writing down the shortest sentence that would let the next person understand. Two places are on hold until the family calls back. Now read it to the colleague who takes the next shift. They may want to know what time the family called. They may have a different rule for the last lesson of the day.",
    "A useful disagreement has just surfaced. We can ask how it gets resolved today and who is allowed to make an exception."
   ],aside:"For a worked example, the companion case follows the same number from a class list into a single booking decision."},
   {title:"Draw the handover",short:"Handover",paragraphs:[
    "Take a sheet of paper. Put the first person’s name on the left and the next person’s on the right. Between them, write down what each person would need to know if the phone rang again.",
    "At a music school, a teacher covering a Friday class might need the room and the lesson plan. The person running payroll needs to know who actually taught the lesson. The same change reaches those two people at different times.",
    "At an archive, a researcher might know an old name for a station. The person entering a new description needs to know where the name came from. A useful handover might be a map, a date and a note about which end of the line people meant."
   ],quote:"A handover is a good place to see what one person knows that the next person needs."},
   {title:"Try a smaller change",short:"A small test",paragraphs:[
    "Back at the pool, we could begin with three numbers written on the back of an envelope. How many places are there? How many have been booked? How many has someone promised to keep open?",
    "Give the envelope to a second person. Ask which class they would offer. If they reach a different answer, keep both explanations. One of the numbers may be wrong. A policy may have changed. Or a perfectly good local habit may never have been written down.",
    "Only then draw the first version of the screen. Use a familiar example. Keep one detail deliberately awkward, such as two callers who want the same place at the same time. Watch who reaches for the phone.",
    "The screen gives everyone a common object to point at. People who barely spoke in the first meeting will often move a label, cross out a word or offer a better example."
   ]},
   {title:"Leave a question open",short:"Next time",paragraphs:[
    "At the end of an early conversation we like to leave with one question we can try together. In the booking example, it might be this. Can the next shift explain the count without calling the person who just went home?",
    "When the team tries the idea on a busy day, the answer may change. The important part is knowing whose experience to ask about, and having enough trust to hear what went wrong.",
    "For a first conversation, a single story is plenty. Tell us about the last time you had to pause before you could say yes."
   ]}
  ],
  quote:"A handover is a good place to see what one person knows that the next person needs.",
  sources:[
   ["Reading note","This essay uses constructed examples to describe how we approach an early conversation. The words are our own."],
   ["Companion case","One place left follows a worked example based on the scope of the Otter Swim Club project."]
  ]
 }
};
