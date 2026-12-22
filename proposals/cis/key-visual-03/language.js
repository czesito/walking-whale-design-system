// The approved claim stays intact. These are proposals for the two
// sentences which follow it. The label on the cover is not a new tagline.
const descriptor="Bespoke AI systems and software";
const claim="We work with people before we work on systems";
const opening={
 know:"Show us something you do in seconds that took years to learn.",
 together:"Our best work together is often something neither of us could have described at our first meeting."
};
const duration={
 intent:"We look for partners who want to work together long after launch.",
 stay:"After launch, we keep improving the system with you.",
 specific:"Together we decide what needs to happen after launch."
};
function passage(o){
 return (opening[o.voice]||opening.know)+" "+(duration[o.promise]||duration.intent);
}
const origin={
 name:"The English name came first. Our founder loves blue whales. What if one did something as ordinary as taking a walk?",
 shore:"A blue whale is extraordinary long before anyone on shore sees it. Now imagine it taking a step.",
 invitation:"Some of the best work we know happens out of sight. We want to take that step with the people behind it."
};
