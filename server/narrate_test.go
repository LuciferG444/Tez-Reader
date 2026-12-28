package server

import (
	"strings"
	"testing"
)

func TestNarrate(t *testing.T) {
	c, id := setup(t, 3, 4)
	if err := c.call("/api/say", M{"voice": 3, "lang": "en", "text": "Hello."}, nil); err == nil || !strings.Contains(err.Error(), "not on this PC") {
		t.Fatal(err)
	}
	for i, x := range []string{`"Hello," said Lin Feng. He bowed.`, `"Who are you?" asked Su Yue.`} {
		if err := c.call("/api/edit", M{"b": id, "ch": 0, "block": i, "text": x}, nil); err != nil {
			t.Fatal(err)
		}
	}
	var ps []personOut
	if err := c.call("/api/cast?b="+id, nil, &ps); err != nil || len(ps) != 2 || ps[0].Name != "Lin Feng" || ps[0].Guess != "m" {
		t.Fatalf("%+v %v", ps, err)
	}
	if err := c.call("/api/cast", M{"b": id, "name": "Su Yue", "gender": "f", "voice": "pc:3"}, nil); err != nil {
		t.Fatal(err)
	}
	c.call("/api/cast/line", M{"b": id, "ch": 0, "block": 0, "who": "Su Yue"}, nil)
	var sp [][]struct{ T, W, G string }
	c.call("/api/speech?ch=0&b="+id, nil, &sp)
	if sp[0][0].W != "Su Yue" || sp[0][0].G != "f" || sp[1][0].W != "Su Yue" || sp[0][1].W != "" {
		t.Fatalf("%+v", sp)
	}
}
