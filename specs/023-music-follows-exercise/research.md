# Research: Music follows the exercise

## R1. Where the mood comes from

**Decision**: the exercise's `technique`, through the table that already gives a saved set its mood.

**Rationale**: it is exactly the owner's mapping, every exercise has one technique, and versions share it.

**Alternatives considered**: a mood tagged on each exercise (work for every exercise, no need yet); pace
from the dose (would make a kettlebell swing Upbeat, but also flowing yoga).

## R2. When it changes

**Decision**: follow `state.index` of the player machine.

**Rationale**: the index moves only in `goTo`, when an exercise opens. The ready view, count-in, side
change and rating question all keep the index, which is what the owner asked for. Skip and Back go
through `goTo` too.

**Alternatives considered**: a machine event for the music (a second source of truth).

## R3. Overlapping two moods

**Finding**: the engine has one music track. `startMusic` with another mood calls `halt()`, which stops
all sounding notes at once. Until now that only happened between Profile's samples; in a session it
would be heard as a cut.

**Decision**: one track per mood, each with its own gain. Fade in 1 s and out 1.5 s, both inside the 3
seconds of FR-004. The hook already stops the old mood (1.5 s) and then starts the new one when the mood
changes, so it works unchanged.

**Rationale**: two gains are the plain way to overlap. Keying tracks by mood limits them to three and
makes going back and forth revive a track instead of adding one. The keys are D, G and C major, close
relatives, so a short overlap isn't harsh.

**Alternatives considered**: fade out, then in (a gap at each change); waiting for the end of the bar
(up to 4 seconds in Calm, over the limit); sliding the tempo (the moods differ in more than tempo).

## R4. The choice

**Decision**: a profile field with the values `exercise` and `session`; anything else reads as
`exercise`. It is used live, like music on/off and "Ask how it went".

**Rationale**: reading it once when the player opens could catch the defaults before the profile has
loaded, for example after a reload.

**Alternatives considered**: a yes/no field (its name would hide what "off" means); fixing it for the
session (the loading problem above).

## R5. Testing the sound

**Decision**: test the decisions (mood, moment, choice) and check the overlap in a browser by ear, as 009
did.

**Rationale**: jsdom has no Web Audio, and a fake one would test the fake.
