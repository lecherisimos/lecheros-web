import av
import json

# Index byte ranges in presentation order. With no B-frames each group
# can be decoded independently, from its first frame, even on reverse scroll.
def write_index(path, frames=480, group=8):
    with av.open(str(path)) as container:
        stream = container.streams.video[0]
        config = stream.codec_context.extradata
        packets = [p for p in container.demux(stream) if p.size]
        assert len(packets)==frames and all(p.is_keyframe==(i%group==0) for i,p in enumerate(packets))
        assert all(a.pos+a.size==b.pos for a,b in zip(packets,packets[1:]))
        info = dict(codec='avc1.'+config[1:4].hex(),description=list(config),group=group,
                    offsets=[p.pos for p in packets]+[packets[-1].pos+packets[-1].size])
        path.with_suffix('.json').write_text(json.dumps(info,separators=(',', ':'))+'\n')
