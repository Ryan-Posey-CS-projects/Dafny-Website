// A single-seat election with three candidates and complete rankings.
datatype Candidate = Cedar | River | Summit

function FirstActive(ballot: seq<Candidate>, active: set<Candidate>): Candidate
  requires exists i :: 0 <= i < |ballot| && ballot[i] in active
  ensures FirstActive(ballot, active) in active
  decreases |ballot|
{
  if ballot[0] in active then ballot[0]
  else
    assert exists i :: 0 <= i < |ballot| && ballot[i] in active;
    var j :| 0 <= j < |ballot| && ballot[j] in active;
    assert ballot[1..][j-1] == ballot[j];
    FirstActive(ballot[1..], active)
}

method Main() {
  var c := [Cedar, River, Summit];
  var r := [River, Cedar, Summit];
  var s := [Summit, River, Cedar];
  var ballots := [c, c, c, c, r, r, r, s, s];
  var order := [Cedar, River, Summit];
  var active := {Cedar, River, Summit};

  while active != {}
    invariant active <= {Cedar, River, Summit}
    decreases |active|
  {
    var counts := map[Cedar := 0, River := 0, Summit := 0];
    for i := 0 to |ballots|
      invariant counts.Keys == {Cedar, River, Summit}
    {
      var ballot := ballots[i];
      assert ballot == c || ballot == r || ballot == s;
      var a :| a in active;
      assert a == ballot[0] || a == ballot[1] || a == ballot[2];
      var choice := FirstActive(ballot, active);
      counts := counts[choice := counts[choice] + 1];
    }

    var lowest :| lowest in active;
    // On a tie, eliminate the last tied candidate in the listed order.
    for i := 0 to |order|
      invariant lowest in active
    {
      var name := order[i];
      if name in active {
        print name, " ", counts[name], "\n";
        if 2 * counts[name] > |ballots| {
          print "Winner: ", name, "\n";
          return;
        }
        if counts[name] <= counts[lowest] { lowest := name; }
      }
    }
    print "Eliminated: ", lowest, "\n";
    active := active - {lowest};
  }
}
